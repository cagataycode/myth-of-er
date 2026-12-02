# The Myth of Er

Plato's Myth of Er (*Republic* X, 614b–621d) as a scroll-driven three.js journey, a companion to
`../allegory`. Everything is generated in code (no image or model files), except the recorded narration in `audio/narration/`.

| Chapter | Passage | What happens |
|---|---|---|
| I · The Pyre | 614b | A battlefield at night; Er's body on the pyre, ringed by torches |
| II · The Meadow | 614c–615a | Two openings in the earth, two in the sky, judges between, four streams of souls |
| III · The Spindle | 616b–617c | Four days' walk across a plain until the column of light stands on the horizon; the ends of the bonds of heaven hanging in it; the spindle turning on the knees of Necessity, a Siren on each rim, and the three Fates on thrones round about, turning the whorls with their hands |
| IV · The Choice | 617d–620e | On the same ground: the prophet on his high platform casts the lots, and each soul picks up its own except Er; patterns of lives laid flat on the ground; the tyranny, the animals, and Odysseus's neglected private life; the procession past the Fates and beneath Necessity's throne |
| V · Forgetting | 621a–b | A march through stifling heat across a cracked, barren plain; at evening the souls kneel at a narrow river and drink from their hands; thunder at midnight, and they shoot up like stars |
| VI · Waking | 621b–c | Dawn, seen through Er's eyes on the pyre |

Chapters III–V stay on the ground, as the text does: the souls travel on foot, and the spindle is
an object in a goddess's lap, not a model of outer space. The whorls follow the text: widths in Plato's order (1st broadest, then 6th, 4th, 8th, 7th, 5th,
3rd, 2nd), his colours (617a), and his speeds (the whole one way, the inner seven slowly the other,
the 8th fastest; 7th, 6th and 5th together; then 4th, 3rd, 2nd). See the comment in `src/cosmos.js`.

The text is a plain-English retelling, not a quoted translation; each passage carries its Stephanus number.

**Sound**, synthesised live: wind and a low drone on the battlefield, an open chord in the meadow, a
high shimmer at the column, the eight Sirens entering one by one into a single harmony, the Fates
singing with them, a grave pedal for the choice, the lots clattering down, hot wind on the plain,
the stream, and thunder with rising sweeps at midnight. **Auto-play** walks the
whole journey in about seven minutes; any manual scroll takes control back.

**Narration** is Oliver Silk (ElevenLabs), rendered once to static mp3s and played as each passage
appears; the music dips under the voice, and auto-play waits for him to finish. To re-render, put
`ELEVENLABS_API=...` in `.env` (never served or committed) and run:

```bash
node tools/narrate.mjs audition          # try presets on one passage -> audio/auditions/
node tools/narrate.mjs all oliver-grave  # every passage -> audio/narration/
node tools/narrate.mjs all oliver-grave 12   # just one passage again
```

Voices, settings (stability, style, speed) and model are the presets in `tools/narrate.mjs`.

## Run

```bash
python3 -m http.server 8092
```

Open `http://localhost:8092`. Add `?p=0.44` (0–1) to jump to a moment.
