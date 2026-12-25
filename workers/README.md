# workers

Python workers that read from Redis Streams.

- Transcription worker: turns each clip into text with Saaras V4 or faster-whisper, then deletes the audio.
- Mention worker: finds brand names in the text, maps each one to a listed parent company and writes the mention to Postgres.

Planned.
