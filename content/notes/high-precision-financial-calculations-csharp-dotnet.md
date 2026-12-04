---
title: "Avoiding Floating-Point Pitfalls in WealthTech & Tax-Harvesting Engines with C#"
date: "2026-11-12"
updatedAt: "2026-11-19"
summary: "Practical .NET engineering patterns for high-precision financial calculation engines: decimal vs double traps, MidpointRounding choices, deterministic FIFO lot matching, and zero-allocation Span<T> pipelines."
tags:
  - "C#"
  - ".NET"
  - "FinTech"
  - "Performance"
category: "Learnings"
featured: false
relatedTools:
  - "json-to-csharp-ts"
  - "swing-trade-calculator"
  - "position-size-calculator"
---

In enterprise portfolio rebalancing and retail tax-harvesting systems, a drift of `0.0001` does not stay invisible. Multiplied across thousands of fractional share lots, daily accruals, and fee schedules, binary floating-point rounding discrepancies quickly trigger reconciliation breaks with custodians and auditors.

Working on large-scale .NET WealthTech engines—and building side tools like **SwingHarvest**—reinforced a few non-negotiable rules around numeric precision, tax-lot determinism, and allocation discipline.

## Rule 1: Never Let `double` Touch Money, Quantities, or Weights

Binary IEEE 754 `double` stores fractions in base-2. Common decimal fractions like `0.1` or `0.01` repeat infinitely in binary (`0.1 + 0.2 == 0.30000000000000004`). In C#, every monetary amount, share quantity, tax rate, and target allocation weight belongs strictly in `System.Decimal` (128-bit base-10 floating point with 28–29 significant digits).

> **Watch out for serialization boundaries:** Standard JSON numbers have no distinction between `double` and `decimal`. Ensure `System.Text.Json` DTOs declare `decimal` properties explicitly—never `double`—so incoming API payloads parse directly via base-10 arithmetic without an intermediate binary conversion loss.

| Field Type | Wrong Type | Correct C# Type | Scale Guideline |
| --- | --- | --- | --- |
| Cash / Notional Value | `double` | `decimal` | Round display to 2 decimals (`0.01`) |
| Fractional Share Qty | `float` / `double` | `decimal` | Preserve 6–8 decimals internally |
| Basis Points / Fees | `double` | `decimal` | Store factor cleanly (`0.0025m`, not `float`) |

## Rule 2: Be Explicit About `MidpointRounding` and Split Residuals

Calling `Math.Round(value, 2)` in C# defaults to `MidpointRounding.ToEven` (banker's rounding)—rounding `.005` toward the nearest even hundredth to prevent upward statistical bias across millions of operations. However, retail brokerage statements and tax forms frequently mandate `MidpointRounding.AwayFromZero` or truncation toward zero depending on jurisdiction.

Even when using `decimal`, splitting a lump sum across pro-rata accounts introduces penny residuals (`100.00m / 3` produces `33.33m * 3 = 99.99m`). Always reconcile residuals deterministically rather than dropping the missing cent:

```csharp
public static decimal[] AllocateProRata(decimal totalAmount, ReadOnlySpan<decimal> weights)
{
    var allocations = new decimal[weights.Length];
    if (weights.Length == 0 || totalAmount == 0m)
        return allocations;

    decimal weightSum = 0m;
    foreach (var w in weights) weightSum += w;
    if (weightSum <= 0m)
        throw new ArgumentException("Total weight must be positive.", nameof(weights));

    decimal allocated = 0m;
    int maxWeightIndex = 0;

    for (int i = 0; i < weights.Length; i++)
    {
        if (weights[i] > weights[maxWeightIndex])
            maxWeightIndex = i;

        var rawShare = totalAmount * (weights[i] / weightSum);
        allocations[i] = Math.Round(rawShare, 2, MidpointRounding.ToEven);
        allocated += allocations[i];
    }

    // Assign any rounding residual to the largest target slice deterministically
    decimal residual = totalAmount - allocated;
    allocations[maxWeightIndex] += residual;
    return allocations;
}
```

## Rule 3: Deterministic FIFO Lot Matching for Tax Harvesting

In Indian equities (STCG vs LTCG at the 12-month boundary) and US tax-loss harvesting workflows, unrealized gain calculations depend strictly on pairing sell executions against historical buy lots in deterministic chronological order. Two bugs creep in frequently:

1. Sorting only by trade date without a tie-breaker (`LotId` or sequence number) breaks determinism when multiple fills occur on the same trading day.
2. Computing cost basis using post-rounded unit prices (`qty * round(price)`) instead of allocating fractional acquisition fees proportionally across open quantities creates phantom tax drift over partial fills.

```csharp
public sealed record TaxLot(
    long LotId,
    DateOnly AcquiredDate,
    decimal RemainingQty,
    decimal UnitCostBasis);

public readonly record struct HarvestResult(
    decimal RealizedStcg,
    decimal RealizedLtcg,
    decimal MatchedQty);

public static HarvestResult EstimateFifoSale(
    Span<TaxLot> openLots,
    decimal sellQty,
    decimal sellNetPrice,
    DateOnly saleDate)
{
    decimal remainingToSell = sellQty;
    decimal stcg = 0m;
    decimal ltcg = 0m;
    decimal matched = 0m;

    for (int i = 0; i < openLots.Length && remainingToSell > 0m; i++)
    {
        ref readonly var lot = ref openLots[i];
        if (lot.RemainingQty <= 0m) continue;

        decimal take = Math.Min(lot.RemainingQty, remainingToSell);
        decimal gain = (sellNetPrice - lot.UnitCostBasis) * take;

        bool isLongTerm = saleDate >= lot.AcquiredDate.AddYears(1);
        if (isLongTerm) ltcg += gain;
        else stcg += gain;

        matched += take;
        remainingToSell -= take;
    }

    return new HarvestResult(
        Math.Round(stcg, 2, MidpointRounding.AwayFromZero),
        Math.Round(ltcg, 2, MidpointRounding.AwayFromZero),
        matched);
}
```

## Rule 4: Keep Hot Loops Allocation-Light

Rebalancing sweeps that evaluate thousands of accounts and hundreds of securities per batch should avoid allocating intermediate LINQ `.Select().ToList()` arrays inside per-lot loops. Using `CollectionsMarshal.AsSpan(lots)` (once sorted and validated) or `ArrayPool<T>.Shared` keeps GC pause times flat even under tight batch windows, while `readonly record struct` avoids heap boxing for transient calculation results.

Exact base-10 arithmetic paired with explicit rounding and deterministic lot order turns financial code from brittle guesswork into something an auditor can verify down to the last cent.
