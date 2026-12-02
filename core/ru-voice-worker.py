"""Silero Russian narrator worker: JSON lines in, JSON lines out (core/ru-voice.js starts it).

In:  {"id": 1, "text": "…", "speaker": "baya"}      one line per request
Out: {"ready": true, "speakers": ["baya", …]}       once, after the model is in memory
     {"id": 1, "wav": "<base64 WAV>"}  or  {"id": 1, "error": "…"}

The model loads once and stays loaded (a short line then takes well under a second), and `speaker`
picks one of the model's voices. Silero's v5 Russian model places word stress itself, which matters
for prompts ("за́мок" and "замо́к" are different words), and reads numbers out loud correctly.

Run: python3 -I core/ru-voice-worker.py <model.pt> [default-speaker]
AGPLv3 — see LICENSE.
"""
import base64
import io
import json
import sys
import wave

MAX_CHARS = 400
DEFAULT_SPEAKER = 'baya'
RATE = 48000


def wav_bytes(samples) -> bytes:
    """Float samples in [-1, 1] → a 16-bit mono WAV in memory."""
    import numpy as np
    pcm = np.clip(np.asarray(samples, dtype=np.float32), -1.0, 1.0)
    data = (pcm * 32767).astype('<i2').tobytes()
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(data)
    return buf.getvalue()


def main() -> int:
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'usage: ru-voice-worker.py <model.pt> [speaker]'}), flush=True)
        return 2
    model_path = sys.argv[1]
    default_speaker = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_SPEAKER
    try:
        import torch
        # A party game on a laptop: two threads is plenty and leaves the TV animation its CPU.
        torch.set_num_threads(max(1, min(2, torch.get_num_threads())))
    except Exception as e:  # noqa: BLE001
        print(json.dumps({'error': f'torch is not installed: {e}'}), flush=True)
        return 1
    try:
        importer = torch.package.PackageImporter(model_path)
        model = importer.load_pickle('tts_models', 'model')
        model.to(torch.device('cpu'))
    except Exception as e:  # noqa: BLE001
        print(json.dumps({'error': f'cannot load {model_path}: {e}'}), flush=True)
        return 1
    speakers = [s for s in getattr(model, 'speakers', []) if s != 'random']
    if default_speaker not in speakers:
        default_speaker = speakers[0] if speakers else DEFAULT_SPEAKER
    print(json.dumps({'ready': True, 'speakers': speakers}), flush=True)
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError:
            continue
        rid = req.get('id')
        text = str(req.get('text') or '')[:MAX_CHARS]
        speaker = req.get('speaker') or default_speaker
        if speaker not in speakers:
            speaker = default_speaker
        if not text.strip():
            print(json.dumps({'id': rid, 'error': 'empty'}), flush=True)
            continue
        try:
            audio = model.apply_tts(text=text, speaker=speaker, sample_rate=RATE)
            data = wav_bytes(audio)
            print(json.dumps({'id': rid, 'speaker': speaker, 'wav': base64.b64encode(data).decode('ascii')}), flush=True)
        except Exception as e:  # noqa: BLE001 — one bad line must not stop the narrator
            print(json.dumps({'id': rid, 'error': str(e)}), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
