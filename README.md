# Twinvest

How fast can a tiny chip make a trading decision?

Twinvest is a latency study on an ESP32-S3 (N16R8). A Mac replays recorded order book ticks over a wired link. Rust firmware on the board keeps a small order book, computes fixed-point features like imbalance and runs a tiny int8 model that says up, down or wait. A cycle counter measures the time from tick to decision and reports p50, p99 and p99.9.

Replayed market data only. No money and no real trades.

The firmware is not written yet.

## Flow

```
Mac (replays recorded ticks)
  |
  | wired link
  v
ESP32-S3
  order book -> features (imbalance, fixed point) -> int8 model
  |
  v
decision: up / down / wait
  + cycle count from tick to decision
```

## Experiments

1. Core pinning: the decision loop pinned to one core vs left unpinned.
2. SIMD: the model with plain loops vs with the chip's vector instructions.
3. SRAM vs PSRAM: the model weights in internal SRAM vs external PSRAM.

Each one runs on the same replayed ticks and reports p50, p99 and p99.9.

## Website

The site lives in `apps/web` (Next.js, static export).

```
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # writes apps/web/out
```

Daily progress goes in the `days` array in `apps/web/content.ts`.
