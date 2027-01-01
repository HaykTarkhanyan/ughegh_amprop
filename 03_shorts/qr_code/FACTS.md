# QR code: facts and sources

Checked on 1 January 2027. The code behind the film is a real one: version 1, level H, the text "MENU" (mask 0); its squares are `BITS` in the scene, and all tests below were made with them. In the picture one square is changed in 13 of the 26 groups, so that nobody can scan the film (DECISIONS #106).

| # | Beat | Fact | Source | How sure |
|---|------|------|--------|----------|
| 1 | hook, same | A code with a bite taken out can still be read. Ours: a round bite at the corner without an eye (radius 8.5 squares) takes 54 of 441 squares and touches exactly 8 of the 26 groups, the most this code can lose; a radius of 8.8 touches 10 and is not read | our own test with two readers, zxing-cpp and OpenCV, 1 January 2027 (`tools/non_essential/qr_test.py`) | sure for this code; whether a real menu's code survives depends on its level and on the place |
| 2 | signs | Dark and light squares carry bits; one codeword is 8 squares. The film calls it a group («խումբ»), not a letter: in our code 4 letters, two service fields and filling share the 9. The eyes and the timing lines belong to no group. Before drawing, a pattern (the mask) is laid over the squares, so one cannot simply read them off: not in the film | [DENSO WAVE](https://www.qrcode.com/en/about/error_correction.html) ("One codeword of QR Code is equal to 8 bits"); ISO/IEC 18004 | sure |
| 3 | signs | Version 1-H: 26 codewords, 9 for the data, 17 for correction, up to 8 wrong ones can be repaired: "(26,9,8)" | [ISO/IEC 18004:2015, Table 9](https://nuintun.github.io/qrcode/spec/ISO-IEC-18004-2015.pdf) | sure. The strongest of four levels (about 7, 15, 25, 30%); the usual one is 15% |
| 4 | line, eat | The idea of Reed-Solomon codes: the message fixes a curve, more points of the same curve are added, any enough of them give the curve back. With two numbers the curve is a straight line, and two points fix it | textbook; the film says that the code's own sum is more complicated | sure for known gaps (erasures); for damage whose place is unknown two extra signs are needed for each wrong one, hence 17 for 8 |
| 6 | logo | There is no free place for a logo: covering squares uses up the correction | [DENSO WAVE, FAQ](https://www.qrcode.com/en/faq.html) ("the QR Code's error correction function is invoked"); ISO Table 1: version 1 has 441 squares and none left over; our test: a round logo of 2.9 squares radius covers 25 squares in 5 groups, still read by both readers | sure; some designs are made around the logo |
| 7 | eyes | The three squares in the corners tell the reader where the code is and how it is turned | ISO/IEC 18004; [Japan Academy, 2023](https://www.japan-acad.go.jp/pdf/youshi/113en/hara_masahiro.pdf) ("position and rotation"); our test: without one of them neither reader finds the code | sure; some readers may manage with two, so the voice says "this time the phone does not find the code" |
| 8 | hara | The makers (Masahiro Hara of DENSO and one colleague) surveyed fliers, magazines, cardboard boxes "all day long for days on end" for the least used ratio of black and white; it was 1:1:3:1:1 | [DENSO WAVE, history](https://www.qrcode.com/en/history/) | sure, the company's own account |
| 9 | hara | The ratio is the same "for any scanline passing through its center"; the voice says «կենտրոնով» | Japan Academy | sure (the three squares have one centre, so every cut is stretched evenly) |
| 10 | hara | 1994; made for car parts in factories, so it had to stand "stains and scratches" | Japan Academy | sure |

## Not used, and why
- "Any 30% can be missing": the percentage is about codewords, not about the area, and the place matters.
- The Go board as the inspiration: told everywhere, the company's history does not mention it.
- The mask, the timing lines, the quiet zone: each needs a beat of its own.
- Music CDs and space probes (the same family of codes): true, but it led away from the story; cut after the checks.

## The two checks of 1 January 2027
A source check by a subagent and a blind check by Codex (gpt-6.1-sol, high). Taken over: "group" instead of "sign", «կենտրոնով», "the proportion of black and white" instead of "the pattern", the makers instead of one man, "this time it does not find the code", no CD, "any two"; the exact 8 in `same`. Not taken: "a code that says MENU cannot open a menu page" (nobody can scan the code in the film); cutting the story of the survey.
