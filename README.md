# Twinvest

Twinvest listens for brand names in everyday speech and paper trades the listed parent company, with no real money. A sentence like "ate Domino's" maps to JUBLFOOD.NS and becomes a paper trade at the next available price. It is built in public for the Sarvam Year-End Hackathon.

## Status

Day 2. The speech to text benchmark is the first piece in the repo. The rest of the pipeline lands day by day until Dec 29.

## How it works

```
Audio source (phone clips now, ESP32-S3 collar button later)
  -> Ingest gateway (Rust, Axum)
  -> Redis Streams
  -> Transcription worker (Python, Saaras V4 and faster-whisper)
  -> Mention worker (brand detection, ticker mapping)
  -> Postgres
  -> Paper-trading engine (pandas, NumPy, yfinance, merge_asof)
  -> FastAPI
  -> Dashboard
```

## Sarvam products

- Saaras V4 transcribes speech, including Hindi and English mixed in one sentence. It runs next to faster-whisper in the benchmark. Used today in `ml/bench/bench.py`.
- Sarvam Prism is planned as a second brand detector that answers yes or no with a probability.
- Bulbul is planned to read each paper trade out loud.

## Setup

You need Python 3.11 or newer and a Sarvam API key from Indus.

```
python -m venv .venv
source .venv/bin/activate
pip install -r ml/requirements.txt
export SARVAM_API_KEY=your_key_here
```

The key is read from the environment only. Do not write it into a file in the repo. `.env` files are ignored by git as a safety net.

Put short voice clips in `ml/data/clips/` with a `labels.csv` that has the columns `file`, `said` and `brands`. Separate several brands with `|`. Then run the benchmark.

```
python ml/bench/bench.py
python ml/bench/bench.py --keyterms
```

`--keyterms` passes the brand list to Saaras as hint words and needs `ml/data/brand_map.csv` with the columns `brand` and `aliases`. Results are written to `docs/bench/`. Audio files are ignored by git, so clips stay on your machine.

To run the website locally you need Node and pnpm:

```
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Layout

- `firmware/` Rust firmware for the ESP32-S3
- `gateway/` Axum ingest service
- `workers/` transcription and mention workers
- `ml/` brand map, benchmark, detectors and paper trading
- `api/` FastAPI service
- `dashboard/` web dashboard
- `docs/devlog/` build notes
- `apps/web/` website (Next.js)
- `packages/brain/` speech handling, brand map and trade logic
- `reference/sketch.js` the p5.js animation the hero is ported from

## Privacy

Only the mentions are kept and the audio is deleted. Test clips are recorded in the author's own voice.

## Licence

MIT. See `LICENSE`.
