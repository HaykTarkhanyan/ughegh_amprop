# Decisions of the channel Everyday Science

Newest at the top. The root `DECISIONS.md` belongs to «Ուղեղ Ամպրոպ»; where that channel's rules also fit here (script rules, two checks, no renders on the laptop, nothing on Meta's sites by machine) they apply as they stand.

## ES-D5. The film compares only what was measured in the same people

- **Date / status:** 2027-01-01, active
- **Decision:** The first script says "100 kg on a cart costs the body nearly as much as 20 kg on the back" (one experiment, Haisman & Goldman 1974), not "a kilogram on the back costs two to three times as much as in a rolling case".
- **Why:** The second sentence divided one study (7.6 W per kg, 8 people) by another (2.3 W per kg, 4 people). The quotient is 3.3; other backpack studies would give 1.4 to 2.8. Codex found it in the blind check.
- **Alternatives rejected:** keeping it with "our calculation" on screen; no number at all (then the film has no proof).
- **What would change this:** a study that measures a real suitcase and a backpack in the same people.

## ES-D4. Four looks of different kinds, one recommended: A, the kitchen table

- **Date / status:** 2027-01-01, proposed; **Aik decides** (ES1)
- **Decision:** Samples of the same nine seconds: A things on a table (3D, real size), B a luggage scanner (3D, see-through), C paper cuttings (real photographs), D two inks (drawn, print of the seventies). Recommended: A.
- **Why A:** its idea is the channel's idea: everyday science played by everyday things. Everything has its real size, so a centimetre is a centimetre. Effort can be seen without a word, because the match burns. The set (table, ruler, notebook, matches, buttons) serves every one of the twelve topics, and a match person is a handful of small boxes. And it gives the channel a name, a logo and a cover: «Լուցկի».
- **Alternatives rejected:** B is the most striking single picture and the best for what is inside things, but it is cold, and half of the topics (coffee, spaghetti, paper) have nothing inside worth seeing. C has the most wit, but every film needs its own photographs, cut by hand. D is the cheapest and the easiest to read, and the look one has seen most often elsewhere.
- **What would change this:** Aik's eye; or the first real film in look A showing that a match person is too thin to carry 75 seconds.

## ES-D3. The film lies in `03_shorts/`, everything else of the channel here

- **Date / status:** 2027-01-01, active until the channel exists
- **Decision:** `03_shorts/one_centimetre/` holds script, facts and plan; `episode.json` has `"channel": "everyday_science"`. Brief, decisions and looks are in `04_everyday_science/`, the code of the looks in `03_shorts/render/src/everyday/`.
- **Why:** the tools look for films in `03_shorts/` and for scenes in `render/`. Moving them is work for the day the channel has accounts.
- **Known gap:** `tools/lang.py` maps one channel to one language, so a second Armenian channel has no place yet. Until `channels.json` knows it, the film must not go through `publish.py` (it refuses it today: no `publish.json`, no cover). The tools do list the film among those of «Ուղեղ Ամպրոպ».
- **Alternatives rejected:** a copy of the whole pipeline here (two of everything to keep in step).
- **What would change this:** the accounts are made: then `channel_of` reads `episode.json`, and `channels.json` gets a third entry.

## ES-D2. The first film starts from the lifted centimetre, not from the cart

- **Date / status:** 2027-01-01, active
- **Decision:** "Roll it and it is light, lift it by one centimetre and it is heavy. What changed?" The old draft `luggage_wheels` starts from "100 kg on wheels is 20 kg on the back" and goes through textbook work, rubber cords and cobbles.
- **Why:** the old draft answers the very same question of Aik's, so a second film needs another way in. This one can be tried at home in five seconds, needs no number, and its question has a one-word answer: «Պահողը».
- **Alternatives rejected:** redrawing the old script in the new look (its shortlist note says "the physics takes over"); starting with the airport (the joke works only after the explanation).
- **What would change this:** Aik prefers the old one (ES4).

## ES-D1. The test for a topic: can the viewer try it tonight at home?

- **Date / status:** 2027-01-01, proposed (ES3)
- **Decision:** a topic is for this channel when it has one ordinary object that the viewer has at home and can try it with. Otherwise it is for «Ուղեղ Ամպրոպ» or for nobody.
- **Why:** without a line between them the two channels would tell the same kind of story: about a dozen unpublished drafts of the first one are everyday science.
- **Alternatives rejected:** dividing by school subject (physics here, psychology there): the viewer doesn't think in subjects.
- **What would change this:** the two channels being watched by clearly different people.
