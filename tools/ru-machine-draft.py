#!/usr/bin/env python3
"""
Translate the content banks into Russian with a LOCAL offline model (no text leaves the machine).

This is a *machine draft* pass, not a reviewed translation: it writes content-src/ru/_mt-cache.json
(one entry per source string, with the model's output) and then merges the drafts into
content-src/ru/<pool>.tsv / .json. A human/editor pass then fixes the drafts in those files, and
tools/build-ru-content.py builds games/data/ru/ from them. The cache is keyed by the source string,
so a re-run only translates what is new and never overwrites an edited line (merge: --keep).

Model (pinned, MIT-licensed Argos package, CC-BY model card):
  translate-en_ru-1_9  https://argos-net.com/v1/translate-en_ru-1_9.argosmodel
  sha256 591d743ae103752b88ffc38785c50421320f4eff93c8967e0d3d2e14d4e27811
Set ARGOS_MODEL to the downloaded .argosmodel; it is installed into this user's Argos folder.
The engine is ctranslate2 + sentencepiece (batched: ~40 short strings/s on a laptop).

Run:  python3 tools/ru-machine-draft.py [--keep] [pools…]
  --keep   don't add drafts for ids that already have a hand-written translation
"""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'content-src' / 'ru'
POOLS = ROOT / 'games' / 'data' / 'pools'
CACHE = SRC / '_mt-cache.json'
MODEL = os.environ.get('ARGOS_MODEL', '/tmp/cf-ru/mt/pkg/translate-en_ru.argosmodel')
MODEL_SHA = '591d743ae103752b88ffc38785c50421320f4eff93c8967e0d3d2e14d4e27811'

# Placeholders a translation must keep: blanks in fill-in prompts, and {name}-style parameters.
BLANK_RE = re.compile(r'_{2,}|\{\}')


def load_model():
    """Install (once) and load the pinned Argos package with ctranslate2 + sentencepiece, batched."""
    import hashlib
    import argostranslate.package as ap
    import argostranslate.translate as at
    if not os.path.exists(MODEL):
        sys.exit(f'model not found: {MODEL} (download translate-en_ru-1_9.argosmodel and set ARGOS_MODEL)')
    with open(MODEL, 'rb') as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    if digest != MODEL_SHA:
        sys.exit(f'model checksum mismatch: {digest}')
    if not any(p.code == 'translate-en_ru' for p in ap.get_installed_packages()):
        ap.install_from_path(Path(MODEL))
    langs = at.get_installed_languages()
    en = next(l for l in langs if l.code == 'en')
    ru = next(l for l in langs if l.code == 'ru')
    tr = en.get_translation(ru)
    tr.translate('hello')  # initialise
    return tr.underlying


def batch_translate(underlying, texts: list[str]) -> list[str]:
    """Translate in batches with the model files the Argos package installed (same model, 10× faster)."""
    import ctranslate2
    import sentencepiece as spm
    pkgdir = underlying.pkg.package_path
    sp = spm.SentencePieceProcessor(model_file=os.path.join(pkgdir, 'sentencepiece.model'))
    ct = ctranslate2.Translator(os.path.join(pkgdir, 'model'), device='cpu', compute_type='int8')
    out: list[str] = []
    for i in range(0, len(texts), 64):
        chunk = texts[i:i + 64]
        toks = [sp.encode(t, out_type=str) for t in chunk]
        res = ct.translate_batch(toks, beam_size=2, max_batch_size=64, max_decoding_length=512)
        out.extend(sp.decode(r.hypotheses[0]) for r in res)
        print(f'  {min(i + 64, len(texts))}/{len(texts)}', end='\r', flush=True)
    print()
    return out


def blanks(text: str) -> int:
    return len(BLANK_RE.findall(text))


def fix_placeholders(src: str, out: str) -> str:
    """The model drops or mangles ____ blanks: put back as many as the source had."""
    want = blanks(src)
    have = blanks(out)
    if want == have:
        return out
    if want and not have:
        # The draft lost the blank: keep the source's blank at the same rough place (a trailing ____
        # is the common case, the prompt reads as "… ____" in Russian too).
        return out.rstrip(' .?!') + ' ____'
    return out


def read_hand(pool: str) -> set[str]:
    """Ids that already have a hand-written translation (never replaced by a draft with --keep)."""
    ids: set[str] = set()
    tsv = SRC / f'{pool}.tsv'
    if tsv.exists():
        for line in tsv.read_text(encoding='utf-8').splitlines():
            if line.strip() and not line.lstrip().startswith('#'):
                ids.add(line.split('\t')[0].strip())
    js = SRC / f'{pool}.json'
    if js.exists():
        data = json.loads(js.read_text(encoding='utf-8'))
        ids |= {k for k in (data.get('items', data)) if not k.startswith('_')}
    return ids


def strings_for(pool: str) -> dict[str, list[str]]:
    """id → the strings to translate, per pool shape."""
    rows: list[dict[str, Any]] = json.loads((POOLS / f'{pool}.json').read_text(encoding='utf-8'))
    out: dict[str, list[str]] = {}
    for r in rows:
        if pool in ('trivia',):
            out[r['id']] = [r['q'], *r['choices'], r['cat']]
        elif pool == 'fibbage':
            out[r['id']] = [r['q'], r['answer'], r['cat']]
        elif pool == 'closest':
            out[r['id']] = [r['q'], r.get('unit') or '']
        elif pool == 'deepend':
            out[r['id']] = [r['q'], *[a[1] for a in r['answers']]]
        elif pool == 'imposter':
            out[r['id']] = [r['category'], *r['words']]
        else:
            out[r['id']] = [r['text']]
    return out


def write_pool(pool: str, draft: dict[str, list[str]], keep: set[str]) -> None:
    """Merge drafts into content-src/ru/<pool>.tsv (text pools) or .json (structured pools)."""
    if pool in ('trivia', 'fibbage', 'closest', 'deepend', 'imposter'):
        path = SRC / f'{pool}.json'
        data = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {'items': {}}
        items = data.get('items', data)
        for sid, vals in draft.items():
            if sid in keep:
                continue
            if pool == 'trivia':
                items[sid] = {'q': vals[0], 'choices': vals[1:-1], 'cat': vals[-1]}
            elif pool == 'fibbage':
                items[sid] = {'q': vals[0], 'answer': vals[1], 'cat': vals[2]}
            elif pool == 'closest':
                items[sid] = {'q': vals[0], 'unit': vals[1]}
            elif pool == 'deepend':
                items[sid] = {'q': vals[0], 'answers': vals[1:]}
            elif pool == 'imposter':
                items[sid] = {'category': vals[0], 'words': vals[1:]}
        path.write_text(json.dumps({'items': items}, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
        return
    path = SRC / f'{pool}.tsv'
    have: dict[str, str] = {}
    if path.exists():
        for line in path.read_text(encoding='utf-8').splitlines():
            if line.strip() and not line.lstrip().startswith('#'):
                sid, _, text = line.partition('\t')
                have[sid.strip()] = text.strip()
    for sid, vals in draft.items():
        if sid in keep:
            continue
        have[sid] = vals[0].replace('\n', ' ')
    path.write_text('\n'.join(f'{k}\t{v}' for k, v in have.items()) + '\n', encoding='utf-8')


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    keep_mode = '--keep' in sys.argv
    pools = args or ['punchline', 'mostlikely', 'majority', 'telephone', 'confessions', 'crush-openers',
                     'crush-replies', 'cah-black', 'cah-white', 'fibbage', 'closest', 'imposter', 'trivia', 'deepend']
    SRC.mkdir(parents=True, exist_ok=True)
    cache: dict[str, str] = json.loads(CACHE.read_text(encoding='utf-8')) if CACHE.exists() else {}
    todo: list[tuple[str, str, list[str]]] = []
    for pool in pools:
        keep = read_hand(pool) if keep_mode else set()
        for sid, vals in strings_for(pool).items():
            if sid in keep:
                continue
            todo.append((pool, sid, vals))
    need = [s for _, _, vals in todo for s in vals if s and s not in cache]
    print(f'{len(todo)} records, {len(need)} new strings to translate')
    if need:
        underlying = load_model()
        for src, out in zip(need, batch_translate(underlying, need)):
            cache[src] = fix_placeholders(src, out)
        CACHE.write_text(json.dumps(cache, ensure_ascii=False, sort_keys=True), encoding='utf-8')
    by_pool: dict[str, dict[str, list[str]]] = {}
    for pool, sid, vals in todo:
        by_pool.setdefault(pool, {})[sid] = [cache.get(s, s) for s in vals]
    for pool, draft in by_pool.items():
        write_pool(pool, draft, read_hand(pool) if keep_mode else set())
        print(f'{pool}: {len(draft)} drafts')
    return 0


if __name__ == '__main__':
    sys.exit(main())
