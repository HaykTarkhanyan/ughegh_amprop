# Decisions of the book channel

Newest on top. Shared rules of the films (script rules, voice, cloud rendering, no safety lectures) are in `../DECISIONS.md` and `../CONVENTIONS.md` and hold here too, unless an entry below says otherwise. Entries marked "proposed" wait for Aik.

## 5. The first film is "where the 21 days come from"

- **Date / status:** 2027-01-01, proposed (BL3); script stage done
- **Decision:** `03_shorts/habit_21/`, from Maltz, *Psycho-Cybernetics* (1960).
- **Why:** Everybody knows the number, hardly anybody the book. It opens on a picture, and the two sources (the book's text and the study of 2010) were read in full.
- **Alternatives rejected:** the shop that knew of the pregnancy (ends on "nobody can prove it"); the day Phileas Fogg won (needs a long explanation of the date line).
- **What would change this:** Aik wants the first film to be about a book one can buy in Armenian; then *The Power of Habit* or *The Little Prince*.

## 4. The look is a carved book

- **Date / status:** 2027-01-01, proposed (BL2)
- **Decision:** All pictures are cut into the pages of one thick book or stacked up out of them; paper white plus one red for the thing the sentence is about. Captions are strips of paper.
- **Why:** The book is the stage, not decoration; it works for any subject (face, house, shoes, a strip of days were tried); 276 frames took about 35 s on the laptop.
- **Alternatives rejected:** letters that act (dry over a minute); bird letters (every figure drawn by hand; kept for films about old Armenian books). `STYLES.md`.
- **What would change this:** Aik prefers another; the first full film shows that 75 seconds of white paper tire the eye.

## 3. A film of this channel lives in `03_shorts/<short>/`, everything else in `05_book_lover/`

- **Date / status:** 2027-01-01, active
- **Decision:** Script, facts and plan of a film go to `03_shorts/<short>/` and its PLAN.md says in the first lines that it belongs to this channel. The look lives in `03_shorts/render/src/books/` with an entry of its own, so the studio of the other channel is not touched.
- **Why:** The tools (voice, timeline, checks, Colab) look for a film there.
- **Alternatives rejected:** a copy of the tools in this folder (every fix twice).
- **What would change this:** several films here; then the tools should learn about channels, as they did about languages. Until then `shorts.py`, the tracker and the website know nothing about the second channel and may list its films with those of «Ուղեղ Ամպրոպ».

## 2. One idea from one book, and the book may be wrong

- **Date / status:** 2027-01-01, proposed
- **Decision:** No summaries. A film starts from one place in one book. What the book says and what the original sources say are checked separately, and a difference between them is the film.
- **Why:** Aik: "its niche will be turning book stuff into short videos", like the Idiot Brain shorts. Channels that retell whole books in Armenian exist already («Հայերեն Գրքեր», «Կարդացել եմ»).
- **Alternatives rejected:** "the ten ideas of book X"; book recommendations.
- **What would change this:** numbers from the first ten films.

## 1. Armenian, for now

- **Date / status:** 2027-01-01, an assumption until Aik answers (BL6)
- **Decision:** Scripts, voice and screen are Armenian.
- **Why:** The shorts Aik named as the model are Armenian.
- **Alternatives rejected:** English at once (the English channel of the other project does not exist yet either).
- **What would change this:** Aik's word. A film in both languages is possible with the tools as they are (main list, #100).
