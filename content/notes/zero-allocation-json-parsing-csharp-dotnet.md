---
title: "High-Throughput JSON & String Parsing in Modern C# with Span<T> and Source Generators"
date: "2026-11-12"
updatedAt: "2026-11-19"
summary: "How to eliminate GC allocation pressure in .NET backend services using ReadOnlySpan<char> slicing instead of string.Split(), compile-time System.Text.Json source generators ([JsonSerializable]), and ArrayPool<T> buffer reuse."
tags:
  - "C#"
  - ".NET"
  - "Performance"
  - "JSON"
category: ".NET & Architecture"
featured: false
relatedTools:
  - "json-to-csharp-ts"
  - "json-formatter"
  - "uuid-generator"
---

When a .NET API handles tens of thousands of structured payloads per minute—ingestion webhooks, telemetry streams, or batch record imports—the primary latency bottleneck is rarely network serialization speed alone. More often, CPU time and latency tail spikes trace back to **ephemeral Gen-0 allocations**: intermediate `string[]` arrays from `string.Split()`, substring copies during key normalization, and reflection metadata walks inside serializers.

Modern C# provides first-class primitives (`ReadOnlySpan<char>`, `System.Text.Json` source generators, and `ArrayPool<T>`) that strip those allocations close to zero while keeping code clean and maintainable.

## Replacing `string.Split()` with `ReadOnlySpan<char>` Slicing

Calling `line.Split(',')` inside a hot ingestion loop allocates both a `string[]` array and a fresh heap `string` per token—even if you only inspect two columns or parse numeric identifiers immediately.

With `ReadOnlySpan<char>`, you can iterate delimited fields over stack-only memory slices without allocating a single object on the managed heap:

```csharp
public readonly record struct ParsedHeader(
    Guid CorrelationId,
    long TenantId,
    int PayloadVersion);

public static bool TryParseHeader(ReadOnlySpan<char> line, out ParsedHeader header)
{
    header = default;

    // Expected wire format: "<uuid>|<tenantId>|<version>"
    int firstSep = line.IndexOf('|');
    if (firstSep <= 0) return false;

    ReadOnlySpan<char> idSpan = line.Slice(0, firstSep);
    ReadOnlySpan<char> rest = line.Slice(firstSep + 1);

    int secondSep = rest.IndexOf('|');
    if (secondSep <= 0) return false;

    ReadOnlySpan<char> tenantSpan = rest.Slice(0, secondSep);
    ReadOnlySpan<char> versionSpan = rest.Slice(secondSep + 1);

    if (!Guid.TryParse(idSpan, out Guid correlationId)) return false;
    if (!long.TryParse(tenantSpan, out long tenantId)) return false;
    if (!int.TryParse(versionSpan, out int version)) return false;

    header = new ParsedHeader(correlationId, tenantId, version);
    return true;
}
```

On .NET 8+, `MemoryExtensions.Split` (`span.Split(ranges, '|')`) makes fixed-width or bounded CSV/pipe tokenization even terser while writing offsets straight into a tiny stack-allocated `Span<Range>`:

```csharp
Span<Range> fields = stackalloc Range[4];
int count = line.Split(fields, '|', StringSplitOptions.TrimEntries);
if (count >= 3 && long.TryParse(line[fields[1]], out long tenantId))
{
    // Zero heap allocations across the entire parse pass
}
```

## Reflection-Free Serialization with `[JsonSerializable]` Source Generators

Default `JsonSerializer.Deserialize<T>(...)` inspects POCO properties dynamically at runtime via reflection and emits IL helpers on cold startup. In multi-service containers or NativeAOT workers, reflection increases cold-start jitter, bloats memory working sets, and breaks aggressive IL trimming.

Switching to a partial `JsonSerializerContext` moves metadata generation entirely to compile time:

```csharp
using System.Text.Json.Serialization;

public sealed record WebhookEnvelope(
    Guid EventId,
    string SourceService,
    DateTimeOffset EmittedAt,
    Dictionary<string, string>? Attributes);

[JsonSourceGenerationOptions(
    PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase,
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    WriteIndented = false)]
[JsonSerializable(typeof(WebhookEnvelope))]
[JsonSerializable(typeof(List<WebhookEnvelope>))]
public partial class AppJsonContext : JsonSerializerContext
{
}
```

Using `AppJsonContext.Default.WebhookEnvelope` gives three immediate production wins:

| Serialization Mode | Startup Cold Hit | Allocation / Call | AOT / Trim Safe |
| --- | --- | --- | --- |
| Reflection (`JsonSerializer`) | Runtime metadata scan | Moderate temporary boxes | Requires preserve attrs |
| Source Gen (`[JsonSerializable]`) | Near zero (pre-generated C#) | Minimal UTF-8 writer path | Yes, 100% static |

> **Tip for DTO workflows:** Whenever you integrate a new third-party API webhook, paste a sample payload into a local schema generator first so your record types align exact nullability and `[JsonPropertyName]` mappings before registering them in `AppJsonContext`.

```csharp
// Consuming directly from UTF-8 bytes without string decoding:
WebhookEnvelope? envelope = JsonSerializer.Deserialize(
    utf8Bytes,
    AppJsonContext.Default.WebhookEnvelope);
```

Notice we never converted incoming UTF-8 request bytes into an intermediate CLR `string`. `System.Text.Json` parses UTF-8 spans directly.

## Reusing Transient Buffers with `ArrayPool<T>` and `ArrayBufferWriter<byte>`

When transforming large payloads—compressing exports, signing canonical webhook bodies, or streaming batched JSON lines—allocating a fresh `byte[65536]` buffer per request pushes buffers straight toward Large Object Heap (LOH) or Gen-2 compaction pressure under concurrency.

Renting from `ArrayPool<byte>.Shared` recycles scratch arrays safely across worker threads as long as you guard returns in a deterministic `try / finally` block:

```csharp
using System.Buffers;
using System.Text.Json;

public static int SerializeToPooledBuffer<T>(
    T payload,
    JsonTypeInfo<T> typeInfo,
    out byte[] rentedBuffer)
{
    var writer = new ArrayBufferWriter<byte>(initialCapacity: 4096);
    using var jsonWriter = new Utf8JsonWriter(writer);

    JsonSerializer.Serialize(jsonWriter, payload, typeInfo);
    jsonWriter.Flush();

    int writtenLength = writer.WrittenCount;
    rentedBuffer = ArrayPool<byte>.Shared.Rent(writtenLength);
    writer.WrittenSpan.CopyTo(rentedBuffer);
    return writtenLength;
}
```

Pair `ArrayPool<T>` with `clearArray: true` on `Return()` whenever buffers held secrets, tokens, or PII so zero sensitive bytes remain resident in shared pool slices.

## Guardrails for Adopting Zero-Allocation Code Safely

Zero-allocation idioms are straightforward once applied consistently, with three practical boundaries worth remembering:

1. **Measure first with `BenchmarkDotNet`:** Focus span optimizations on hot parser loops and high-QPS endpoints rather than once-per-startup config readers where readability wins.
2. **Never let rented buffers escape ownership:** Wrap `ArrayPool<T>.Shared.Rent` inside an explicit `IDisposable` lease struct (`RentedBuffer`) so early returns or exceptions never leak pooled arrays.
3. **Keep DTO schemas typed strictly:** Combine `[JsonSerializable]` contexts with immutable `record` models so serializers and callers share clear compile-time guarantees.

Together, `ReadOnlySpan<char>` slicing, source-generated `System.Text.Json` contexts, and pooled scratch buffers routinely cut Gen-0 GC collections by 60–85% in production .NET services—keeping tail latencies flat under burst load.
