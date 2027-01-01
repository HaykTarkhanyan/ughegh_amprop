# Three looks, tried on the same opening

Each is 9.2 seconds of the first film (`../03_shorts/habit_21/`), the same words and the same voice. Everything is drawn by code, no image or video models. Films: `samples/`. Code: `../03_shorts/render/src/books/`.

| | A. The carved book | B. Letters that act | C. Bird letters |
|---|---|---|---|
| The idea of a book behind it | a thick book as a block of paper: every picture is cut into its pages, sheet by sheet, or stacked up out of them | type: a printer's letters leave their line and become things | the Armenian manuscript: scribes built letters out of birds and drew small people in the margins |
| What happens in the sample | the 21 is cut 21 sheets deep, 21 holes are the days; the page closes over it, a face comes up, the nose grows out of the book | the words slam onto a poster; the 1 becomes a nose, the 2 a mouth, two Օ the eyes, the question mark ՞ a brow; then nine faces with other letters as noses | a swan is the 2, a heron the 1, 21 flowers open in the margin; the page moves down to a man whose nose grows into a tendril, and the heron sits down on it |
| Colours | paper white, red for the thing the sentence is about | two inks on coloured paper, another paper for every film | gold, blue, red and green on parchment |
| Good for | anything: houses, shoes, faces, numbers, maps | words, numbers, jokes; weak for places and things | old books, history, fables, anything Armenian |
| Weak at | many small figures at once; bright colours | a whole minute without one real thing gets dry | everything has to be drawn by hand; a graph or a shop looks forced |
| Work per film | silhouettes with a height; the three extra pictures below are about 20 lines of code | the least | the most |
| Render, 9 s at 648 x 1152 on the laptop | about 35 s | about 70 s | about 90 s |

## What I would take

**A, the carved book.** It is the only one of the three in which the book is not a theme but the stage: all films would happen inside one. It stops the thumb (people know paper, and have not seen it move like this), it carries any subject, and it has nothing in common with the clay people of «Ուղեղ Ամպրոպ». Three more pictures of the same film, the house, the shoes and the strip of days, are in `samples/` as proof that it does more than one trick.

C is the most Armenian and the warmest; I would keep it for special films, the Friday book first of all. B is the cheapest and would make good covers.

## How the carved book works

`Carved.tsx`: a first pass writes how many sheets are cut away or piled up at every point (a height field), a second pass looks at it from above and finds the sheet under every pixel, its shadow and its print. The print is the beginning of Tumanyan's «Քաջ Նազարը». Numbers and silhouettes get their round edges from a distance transform, the face is a formula. A scene is therefore a list of silhouettes, each with a height and a roundness (`MORE` in the same file).

## What was thrown out on the way

- A: the first nose was a red ball and made a clown; the moustache looked like teeth; the print was so dark that the face drowned in it; the raised page turned pink.
- B: the specks of worn ink looked like television noise; white paper was dull beside the other two; the captions said the same words as the poster, so the poster now has none.
- C: the first nose was a straight pink rod, which read as something else; the parchment was brown and dirty; the miniature stood under the captions.

To see them again: `bash film_books.sh BookCarved` (or `BookLetters`, `BookBirds`) in `03_shorts/render/`, single frames with `look_books.sh`.
