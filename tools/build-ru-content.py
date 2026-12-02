#!/usr/bin/env python3
"""
Build the Russian content layer (games/data/ru/<pool>.json) from content-src/ru/.

Source of truth — hand-written, id-keyed, so a re-run never loses work:
  content-src/ru/<pool>.tsv   "<source id>\\t<text>"          text pools (prompts, cards)
  content-src/ru/<pool>.json  { "<source id>": {…fields…} }   structured pools (trivia, imposter, …)
  content-src/ru/exceptions.json
                              { "<pool>": { "<source id>": "why it stays in its original script" } }

Output — one row per source record that has a Russian version:
  { …source row…, …translated fields…, id: "ru:<source id>", lang: "ru", srcLang: "en" | "fr" }
The English/French pools (games/data/pools/) are never touched. Ids are namespaced, so the no-repeat
history stays per language and an English room can never draw a Russian card (games/library.js).

Run:  python3 tools/build-ru-content.py           # write games/data/ru/
      python3 tools/build-ru-content.py --check   # fail if the built files are stale
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'content-src' / 'ru'
POOLS = ROOT / 'games' / 'data' / 'pools'
OUT = ROOT / 'games' / 'data' / 'ru'

# Translatable fields per pool (everything else is copied from the source row).
FIELDS: dict[str, list[str]] = {
    'punchline': ['text'], 'mostlikely': ['text'], 'majority': ['text'], 'telephone': ['text'],
    'confessions': ['text'], 'crush-openers': ['text'], 'crush-replies': ['text'],
    'cah-black': ['text'], 'cah-white': ['text'],
    'trivia': ['q', 'choices', 'cat'],
    'fibbage': ['q', 'answer', 'cat'],
    'closest': ['q', 'unit'],
    'deepend': ['q', 'answers'],
    'imposter': ['category', 'words'],
}
# Fields that are lists of strings: a translation must keep the length and order.
LISTS = {'trivia': ['choices'], 'deepend': ['answers'], 'imposter': ['words']}


def read_source(pool: str) -> dict[str, dict[str, Any]]:
    """Source id → translated fields, from the pool's TSV and/or JSON (JSON wins on a clash)."""
    out: dict[str, dict[str, Any]] = {}
    tsv = SRC / f'{pool}.tsv'
    if tsv.exists():
        for raw in tsv.read_text(encoding='utf-8').splitlines():
            line = raw.rstrip('\n')
            if not line.strip() or line.lstrip().startswith('#'):
                continue
            sid, _, text = line.partition('\t')
            if not text.strip():
                continue
            out[sid.strip()] = {'text': text.strip()}
    js = SRC / f'{pool}.json'
    if js.exists():
        data = json.loads(js.read_text(encoding='utf-8'))
        items = data.get('items', data)
        for sid, val in items.items():
            if sid.startswith('_'):
                continue
            out[str(sid)] = val if isinstance(val, dict) else {'text': str(val)}
    return out


# A value that is just a number (with punctuation/units) is never translated: the model has been seen to
# echo "2" as "2 2" and "13" as "133", which would make a right answer wrong.
NUMERIC = re.compile(r"^[\d\s.,:;/\-–—%°$€£()'\"′″]+$")


def keep_numeric(src_val: Any, tr_val: Any) -> Any:
    """Numeric values stay exactly as the source has them."""
    if isinstance(src_val, str) and NUMERIC.match(src_val.strip()) and isinstance(tr_val, str):
        return src_val
    return tr_val


def localized_fields(pool: str, src_row: dict[str, Any], tr: dict[str, Any]) -> dict[str, Any] | None:
    """The Russian fields for one source row, or None when the translation is incomplete."""
    out: dict[str, Any] = {}
    for f in FIELDS[pool]:
        if f not in tr:
            return None
        val = tr[f]
        if f in LISTS.get(pool, []):
            src_list = src_row.get(f) or []
            if not isinstance(val, list) or len(val) != len(src_list):
                return None
            if pool == 'deepend':
                # Each answer is [tier, word]: the tier (how common the answer is) is the game's, the
                # word is translated. Losing the tier would break the dive chart.
                out[f] = [[src_list[i][0], val[i]] for i in range(len(src_list))]
            else:
                out[f] = [keep_numeric(a, b) for a, b in zip(src_list, val)]
        elif f == 'unit':
            # A question without a unit ("How many cards in a deck?") has an empty one: that is complete.
            out[f] = val.strip() if isinstance(val, str) else ''
        else:
            if not isinstance(val, str) or not val.strip():
                return None
            out[f] = keep_numeric(src_row.get(f), val.strip())
    return out


def build_pool(pool: str, exceptions: dict[str, str]) -> tuple[list[dict[str, Any]], list[str]]:
    src_rows: list[dict[str, Any]] = json.loads((POOLS / f'{pool}.json').read_text(encoding='utf-8'))
    src_ids = {r['id'] for r in src_rows}
    tr = read_source(pool)
    problems = [f'{pool}: unknown id {sid}' for sid in tr if sid not in src_ids]
    rows: list[dict[str, Any]] = []
    for src in src_rows:
        sid = src['id']
        if sid in exceptions:
            # Deliberately kept in its original script (a brand, a proper name): copied through, with a reason.
            rows.append({**src, 'id': 'ru:' + sid, 'lang': 'ru', 'srcLang': src.get('lang', 'en'),
                         'ruException': exceptions[sid]})
            continue
        fields = localized_fields(pool, src, tr.get(sid, {}))
        if fields is None:
            continue
        if pool == 'imposter':
            # The secret word is one of the category's words: take the Russian word from its place.
            try:
                fields['word'] = fields['words'][src['words'].index(src['word'])]
            except (KeyError, ValueError):
                return rows, problems + [f'{pool}: {sid} has no word in its list']
        rows.append({**src, **fields, 'id': 'ru:' + sid, 'lang': 'ru', 'srcLang': src.get('lang', 'en')})
    return rows, problems


def main() -> int:
    check = '--check' in sys.argv
    exc_file = SRC / 'exceptions.json'
    exceptions: dict[str, dict[str, str]] = json.loads(exc_file.read_text(encoding='utf-8')) if exc_file.exists() else {}
    problems: list[str] = []
    for pool in FIELDS:
        if not (POOLS / f'{pool}.json').exists():
            problems.append(f'{pool}: no source pool')
            continue
        rows, probs = build_pool(pool, exceptions.get(pool, {}))
        problems.extend(probs)
        text = json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
        path = OUT / f'{pool}.json'
        if check:
            if not path.exists() or path.read_text(encoding='utf-8') != text:
                problems.append(f'{pool}: games/data/ru/{pool}.json is stale (run python3 tools/build-ru-content.py)')
            continue
        OUT.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding='utf-8')
        print(f'{pool:14s} {len(rows):5d} Russian rows')
    for p in problems:
        print('  ! ' + p, file=sys.stderr)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
