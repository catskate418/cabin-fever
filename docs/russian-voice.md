# Russian narrator voice (Silero TTS)

The Russian narrator is made on the server with [Silero TTS](https://github.com/snakers4/silero-models)
v5 (Russian) in a local Python worker (`core/ru-voice-worker.py`, started by `core/ru-voice.js`), so a
home network needs no internet after the image is built.

| what | source | licence |
|---|---|---|
| `core/ru-voice-worker.py` | this repo | AGPL-3.0 |
| `v5_ru.pt` (model, 145 MB, 5 voices) | https://models.silero.ai/models/tts/ru/v5_ru.pt | CC BY-NC-SA 4.0 |
| torch / numpy / scipy wheels | PyPI and the PyTorch CPU index | BSD-3 / BSD-3 / BSD-3 |

* SHA-256 of the model: `7ba04d42340fe0398042eed2e0d12d62e23096d626b1b9feff4dcb1309197ab4`
* Prepare it once: `python3 -I tools/prepare-silero-ru.py`. It downloads the model, checks that hash,
  makes `vendor/silero-ru/venv`, installs the pinned wheels (`tools/silero-ru.requirements.txt`, every
  one with its SHA-256) and speaks a test line. The Docker image does the same while building, for both
  `full` and `lite`.
* Voices: `baya` (female, default), `aidar` (male), `kseniya`, `xenia`, `eugene`. The TV's
  ⚙ Settings → 🎙 Голос picks one; the choice is kept on that TV.
* The model places Russian word stress itself ("за́мок" vs "замо́к") and reads numbers aloud.
* `RUMPUS_TTS_RU=0` turns the server voice off (the TV says so in Russian and keeps the subtitles);
  `RUMPUS_TTS_RU_DIR` and `RUMPUS_TTS_RU_MODEL` point at another model folder.

Silero models are **non-commercial** (CC BY-NC-SA 4.0). This is a private cottage game; don't sell a
build that ships this voice.
