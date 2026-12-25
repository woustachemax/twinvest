import argparse
import csv
import os
import re
import time
from pathlib import Path

import pandas as pd
from jiwer import wer

ML_DIR = Path(__file__).resolve().parents[1]
CLIPS_DIR = ML_DIR / "data" / "clips"
BRAND_MAP = ML_DIR / "data" / "brand_map.csv"
OUT_DIR = ML_DIR.parent / "docs" / "bench"
PUNCT = re.compile(r"[!\"#$%&'()*+,\-./:;<=>?@\[\\\]^_`{|}~।’‘“”]")


def norm(text):
    return " ".join(PUNCT.sub("", text.lower()).split())


def squash(text):
    return norm(text).replace(" ", "")


def brand_survival(transcript, brands):
    if not brands:
        return None
    heard = squash(transcript)
    return sum(squash(b) in heard for b in brands) / len(brands)


def read_labels():
    with open(CLIPS_DIR / "labels.csv", newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for row in rows:
        row["brand_list"] = [b.strip() for b in row["brands"].split("|") if b.strip()]
    return rows


def read_keyterms():
    terms = []
    with open(BRAND_MAP, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            for term in [row["brand"], *row["aliases"].split("|")]:
                term = term.strip()
                if term and len(term) <= 64 and term not in terms:
                    terms.append(term)
    return terms[:50]


def whisper_runner(size, lang):
    from faster_whisper import WhisperModel

    model = WhisperModel(size, device="cpu", compute_type="int8")

    def run(path):
        segments, _ = model.transcribe(str(path), language=lang)
        return " ".join(s.text.strip() for s in segments)

    return run


def saaras_runner(client, mode, terms):
    def run(path):
        args = {"model": "saaras:v4", "mode": mode, "language_code": "unknown"}
        if terms:
            args["keyterms"] = terms
        with open(path, "rb") as audio:
            response = client.speech_to_text.transcribe(file=audio, **args)
        return response.transcript

    return run


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sizes", nargs="*", default=["tiny", "base", "small"])
    parser.add_argument("--lang", default=None)
    parser.add_argument("--modes", nargs="*", default=["transcribe", "codemix"])
    parser.add_argument("--keyterms", action="store_true")
    args = parser.parse_args()

    from sarvamai import SarvamAI

    client = SarvamAI(api_subscription_key=os.environ["SARVAM_API_KEY"])
    runners = {f"whisper-{s}": whisper_runner(s, args.lang) for s in args.sizes}
    for mode in args.modes:
        runners[f"saaras-v4-{mode}"] = saaras_runner(client, mode, None)
        if args.keyterms:
            runners[f"saaras-v4-{mode}-keyterms"] = saaras_runner(client, mode, read_keyterms())

    labels = read_labels()
    rows = []
    for name, run in runners.items():
        for label in labels:
            start = time.perf_counter()
            transcript = run(CLIPS_DIR / label["file"])
            seconds = time.perf_counter() - start
            rows.append(
                {
                    "model": name,
                    "clip": label["file"],
                    "seconds": seconds,
                    "wer": wer(norm(label["said"]), norm(transcript)),
                    "brand_survival": brand_survival(transcript, label["brand_list"]),
                    "transcript": transcript,
                }
            )

    runs = pd.DataFrame(rows)
    summary = (
        runs.groupby("model")[["seconds", "wer", "brand_survival"]].mean().round(3).reset_index()
    )
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    runs.to_csv(OUT_DIR / "runs.csv", index=False)
    summary.to_csv(OUT_DIR / "whisper_day1.csv", index=False)
    print(summary.to_string(index=False))


if __name__ == "__main__":
    main()
