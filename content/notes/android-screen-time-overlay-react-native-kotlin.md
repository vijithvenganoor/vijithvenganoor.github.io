---
title: "Architecting a Floating Android Companion Overlay with React Native, Kotlin Services & SQLite"
date: "2026-11-24"
updatedAt: "2026-11-28"
summary: "Engineering notes from building ByteBuddy: bridging React Native (Expo) UI screens with a native Kotlin WindowManager foreground overlay service, UsageStatsManager polling, and local SQLite persistence."
tags:
  - "React Native"
  - "Kotlin"
  - "Android"
  - "SQLite"
category: "Mobile & Android"
featured: false
relatedTools:
  - "app-icon-generator"
  - "android-dp-converter"
---

Most digital wellbeing apps fail because of friction at the exact moment distraction hits. A dashboard buried inside an app drawer cannot stop muscle memory from tapping an infinite feed. To interrupt compulsive habits gently, the intervention has to live **above** other apps.

While building **ByteBuddy (ScreenTimePet)**—an Android digital wellbeing companion starring Milo the interactive desktop pet—I split the architecture into two clean layers: a fast React Native (Expo) configuration shell and a resilient native Kotlin overlay engine backed by local SQLite.

## Dividing Responsibility Between JavaScript and Kotlin

Running a floating overlay directly inside the JS thread is fragile: when Android backgrounds your main `Activity` or reclaims memory under pressure, the JS runtime pauses first. By isolating the overlay inside an Android `LifecycleService` in Kotlin, Milo stays responsive even when the user hasn't opened the main app in hours.

- **React Native Layer:** Onboarding permissions, blocked-app selection lists, screen-time charts, pet customization, and quest logs.
- **Native Kotlin Service:** `WindowManager` overlay attachment, touch/drag physics, Lottie state transitions, and low-overhead foreground app inspection via `UsageStatsManager`.
- **Shared Source of Truth:** Local SQLite database + lightweight React Native native module events (`DeviceEventManagerModule`) when the app is in the foreground.

## Managing `WindowManager` Overlay Parameters Cleanly

Modern Android releases (API 26+) require `TYPE_APPLICATION_OVERLAY` alongside careful flag choreography so floating views never hijack keyboard navigation or break notification shade gestures.

```kotlin
private fun buildOverlayLayoutParams(
    density: Float,
    startX: Int,
    startY: Int
): WindowManager.LayoutParams {
    val sizePx = (78 * density).toInt()
    return WindowManager.LayoutParams(
        sizePx,
        sizePx,
        WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED,
        PixelFormat.TRANSLUCENT
    ).apply {
        gravity = Gravity.TOP or Gravity.START
        x = startX
        y = startY
    }
}
```

### Touch vs. Drag Discrimination in `OnTouchListener`

Users expect to drag a companion pet anywhere along screen edges *and* tap it to trigger quick interactions. A naive click listener swallows drags, while `ACTION_MOVE` without a touch-slop threshold makes taps jittery:

```kotlin
val touchSlop = ViewConfiguration.get(context).scaledTouchSlop

view.setOnTouchListener { v, event ->
    when (event.actionMasked) {
        MotionEvent.ACTION_DOWN -> {
            downRawX = event.rawX
            downRawY = event.rawY
            initialX = params.x
            initialY = params.y
            isDragging = false
            true
        }
        MotionEvent.ACTION_MOVE -> {
            val dx = (event.rawX - downRawX).toInt()
            val dy = (event.rawY - downRawY).toInt()
            if (!isDragging && (abs(dx) > touchSlop || abs(dy) > touchSlop)) {
                isDragging = true
            }
            if (isDragging) {
                params.x = clampX(initialX + dx)
                params.y = clampY(initialY + dy)
                windowManager.updateViewLayout(v, params)
            }
            true
        }
        MotionEvent.ACTION_UP -> {
            if (!isDragging) {
                v.performClick()
                onPetTapped()
            } else {
                snapToNearestHorizontalEdge(v, params)
            }
            true
        }
        else -> false
    }
}
```

Always convert visual dimensions using `dp` (`78 * resources.displayMetrics.density`) rather than fixed pixels so the companion footprint stays identical across `xhdpi`, `xxhdpi`, and `xxxhdpi` displays.

## Low-Battery `UsageStatsManager` Polling

Continuous background telemetry is notorious for draining batteries if implemented with aggressive `Handler` loops or naive wake locks. Two simple patterns kept ByteBuddy's battery impact under 1%:

1. **Adaptive Interval Backoff:** Query `UsageStatsManager.queryEvents()` every 3 seconds *only while* the screen is interactive (`PowerManager.isInteractive`), and unsubscribe immediately on `Intent.ACTION_SCREEN_OFF`.
2. **Event Windowing Over Full App Summaries:** Reading raw `UsageEvents` deltas for the trailing 10 seconds avoids scanning daily bucket aggregates repeatedly.

```kotlin
fun detectForegroundPackage(usageStats: UsageStatsManager): String? {
    val end = System.currentTimeMillis()
    val start = end - 10_000L
    val events = usageStats.queryEvents(start, end)
    val event = UsageEvents.Event()
    var latestPkg: String? = null

    while (events.hasNextEvent()) {
        events.getNextEvent(event)
        if (event.eventType == UsageEvents.Event.ACTIVITY_RESUMED) {
            latestPkg = event.packageName
        }
    }
    return latestPkg
}
```

## Synchronizing State with On-Device SQLite

Rather than serializing complex JSON payloads across the React Native bridge on every intervention tick, store cooldown timestamps, tracked packages, and daily streak counters directly in local SQLite (`SQLiteOpenHelper` on Kotlin, `expo-sqlite` on JS) with WAL mode enabled (`PRAGMA journal_mode=WAL;`).

WAL lets concurrent readers in React Native render fresh screen-time summaries cleanly while the Kotlin foreground service appends intervention records without lock contention—all while keeping every byte of user behavior 100% private on the device.
