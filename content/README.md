# Custom content packs

Drop JSON files here to add your own prompts — no rebuild needed (this folder
is mounted into the container; restart it to pick up changes).
By default your entries are **added** to the built-in ones. Set
`RUMPUS_CONTENT_MODE=replace` to use only yours.

| File               | Game              | Format                                                      |
|--------------------|-------------------|-------------------------------------------------------------|
| `mostlikely.json`  | Cabin Superlatives    | `["Who is most likely to …?", …]`                           |
| `majority.json`    | Campfire Consensus    | `["Name a …", …]`                                           |
| `closest.json`     | Closest Cast     | `[{"q": "How many …?", "answer": 42, "unit": "km"}, …]`     |
| `imposter.json`    | Odd Duck Out       | `[{"category": "Snacks", "words": ["Chips", "Popcorn", …]}]` (4+ words) |
| `telephone.json`   | Message in a Bottle  | `["A moose in a canoe", …]` (starter suggestions)          |
| `punchline.json`   | Campfire Quips       | `["The worst thing to say on a first date", …]` (answer/vote) |
| `confessions.json` | Porch Confessions    | `["The most awkward thing I ever did", …]`                  |
| `trivia.json`      | Lakeside Quiz        | `[{"q": "…?", "choices": ["a","b","c","d"], "correct": 2, "cat": "…"}]` |
| `fibbage.json`     | Fish Tales           | `[{"q": "… ____.", "answer": "…"}]` (the blank is required)  |
| `cah-black.json`   | Rainy Day Cards      | `[{"text": "… ____.", "pick": 1}]` (a blank or a question)   |
| `cah-white.json`   | Rainy Day Cards      | `["Answer card text", …]`                                   |
| `crush-openers.json` / `crush-replies.json` | Cottage Crush | `["A note to slip someone", …]` / `["A reply to a note", …]` |
| `deepend.json`     | The Deep End         | `[{"q": "Name a city", "answers": [[tier, "answer", "synonym…], …]}]` (0 = everyone says it, 4 = the deep end) |

Every entry can carry `"lang": "ru"` (Russian rooms only), `"lang": "fr"` (French rooms) or nothing
(English), and `"a": true` for 18+. A Russian room draws only cards tagged `ru`.

See `example-mostlikely.json` (rename it to `mostlikely.json` to use it).
Step-by-step guide (in Russian, with the web editor): `docs/add-your-own-questions.md`.
