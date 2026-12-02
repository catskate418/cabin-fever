#!/usr/bin/env python3
"""
Prepare the Russian narrator voice for the server: Silero TTS v5 (Russian) in a local venv.

Online step, run once (the Docker image does it while building; afterwards the game is fully
offline): download the pinned model, check its SHA-256, make a venv and install the pinned wheels,
then speak one test line to prove the model and the runtime agree.

    python3 -I tools/prepare-silero-ru.py [dir]      # default: vendor/silero-ru

What it leaves in <dir>:
    v5_ru.pt        the model (145 MB, 5 Russian voices, marks word stress itself)
    venv/           torch (CPU), numpy, scipy, from PyPI with hashes (tools/silero-ru.requirements.txt)
    MODEL_CARD.md   licence and source, copied into the image
core/ru-voice.js starts core/ru-voice-worker.py with <dir>/venv/bin/python and reads <dir>/v5_ru.pt.

Silero models are CC BY-NC-SA 4.0 (non-commercial): fine for a private cottage game, not for selling.
AGPLv3 — see LICENSE.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import subprocess
import sys
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
MODEL_URL = 'https://models.silero.ai/models/tts/ru/v5_ru.pt'
MODEL = 'v5_ru.pt'
MODEL_SHA256 = '7ba04d42340fe0398042eed2e0d12d62e23096d626b1b9feff4dcb1309197ab4'
LICENCE_URL = 'https://raw.githubusercontent.com/snakers4/silero-models/master/LICENSE'

CARD = """# Russian narrator voice — Silero TTS

* Model: Silero TTS v5, Russian (`v5_ru.pt`), speakers: baya, aidar, kseniya, xenia, eugene.
* Source: https://models.silero.ai/models/tts/ru/v5_ru.pt
* SHA-256: {sha}
* Licence: CC BY-NC-SA 4.0 (Silero Models, https://github.com/snakers4/silero-models) —
  non-commercial use, attribution, share-alike. This game is a private, non-commercial cottage game.
* Runtime: PyTorch (CPU build) + numpy + scipy, pinned in tools/silero-ru.requirements.txt.
* The model marks Russian word stress itself ("за́мок" vs "замо́к") and reads numbers aloud.
"""


def sha256(path: Path) -> str:
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def verify(path: Path, want: str) -> None:
    got = sha256(path)
    if got != want:
        raise SystemExit(f'SHA-256 mismatch for {path}: {got} (expected {want})')


def download(url: str, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    part = target.with_suffix(target.suffix + '.part')
    subprocess.run(['curl', '--fail', '--location', '--silent', '--show-error', '--retry', '3',
                    '--proto', '=https', '--proto-redir', '=https', '--output', str(part), url], check=True)
    part.replace(target)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dir', nargs='?', type=Path, default=TOOLS.parent / 'vendor' / 'silero-ru')
    dest = parser.parse_args().dir.resolve()
    dest.mkdir(parents=True, exist_ok=True)

    model = dest / MODEL
    if model.exists():
        verify(model, MODEL_SHA256)
    else:
        print(f'downloading {MODEL}…')
        download(MODEL_URL, model)
        verify(model, MODEL_SHA256)

    licence = dest / 'SILERO-LICENSE.txt'
    if not licence.exists():
        download(LICENCE_URL, licence)
    (dest / 'MODEL_CARD.md').write_text(CARD.format(sha=MODEL_SHA256), encoding='utf-8')

    python = dest / 'venv' / 'bin' / 'python'
    if not python.exists():
        subprocess.run([sys.executable, '-I', '-m', 'venv', str(dest / 'venv')], check=True)
    lock = TOOLS / 'silero-ru.requirements.txt'
    subprocess.run([str(python), '-I', '-m', 'pip', '--isolated', '--disable-pip-version-check', 'install',
                    '--no-cache-dir', '--require-hashes', '-r', str(lock),
                    '--extra-index-url', 'https://download.pytorch.org/whl/cpu'], check=True)

    # Actually speak a line: catches a wrong torch build, a missing scipy or a bad model file now,
    # not at the party. The request is JSON text encoded to UTF-8 — a bytes literal cannot hold
    # Cyrillic (that was a real bug: the script did not even parse).
    worker = TOOLS.parent / 'core' / 'ru-voice-worker.py'
    request = json.dumps({'id': 1, 'text': 'Привет! Ёж набрал 21 очко.'}, ensure_ascii=False) + '\n'
    sample = subprocess.run([str(python), '-I', str(worker), str(model)],
                            input=request.encode('utf-8'),
                            capture_output=True, timeout=300)
    out = sample.stdout.decode('utf-8', 'replace')
    wav = None
    for line in out.splitlines():
        if not line.startswith('{'):
            continue
        try:
            msg = json.loads(line)
        except json.JSONDecodeError:
            continue
        if msg.get('wav'):
            wav = base64.b64decode(msg['wav'])
            break
    if '"ready"' not in out or not wav or len(wav) < 8000:
        raise SystemExit(f'Silero did not produce speech:\n{out}\n{sample.stderr.decode("utf-8", "replace")[-800:]}')
    print(f'Russian voice ready in {dest} ({len(wav)} byte test WAV)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
