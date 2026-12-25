# ml

Brand map, speech to text benchmark, brand detectors and the paper trading engine.

- `bench/bench.py` compares faster-whisper sizes with Saaras V4 on labelled clips. Built.
- `requirements.txt` lists the Python packages for the benchmark.
- `data/clips/` holds test clips and `labels.csv`. Audio files are ignored by git.
- `data/brand_map.csv` maps brands and aliases to tickers. Planned.
- Paper trading with pandas, NumPy, yfinance and `merge_asof` to fill each mention at the next available price. Planned.
