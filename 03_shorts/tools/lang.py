"""The language of a Short (DECISIONS #100). One folder is one film in one language, and the name of its script file says which:

    <short>/beats.hy.json    Armenian, the channel «Ուղեղ Ամպրոպ»
    <short>/beats.en.json    English, a channel of its own

A film only in English is a folder like any other, with its scene written in English. A film in both languages has two folders, <short>/ and <short>_en/ (tools/new_english.py makes the second one):
each has its own script, voice, drafts, cover and posting; the scene is the same, and render/src/data/<short>_en.picture.json holds the English for its cue words and for the words in the picture.

Every tool asks here instead of naming beats.hy.json. Standard library, and num2words for English numbers.
"""
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

import hy_numbers

SHORTS = Path(__file__).resolve().parents[1]
ARMENIAN = re.compile(r"[\u0531-\u058F]")


def _spoken_en(text: str) -> str:
    """The text with its numbers as the English voice says them: years in pairs, 5th, 3.5, 40%, 97°."""
    from num2words import num2words

    def number(m: re.Match) -> str:
        whole, tail = m.group(1).replace(",", ""), m.group(2) or ""
        if tail in ("st", "nd", "rd", "th"):
            return num2words(int(whole), to="ordinal")
        year = re.fullmatch(r"1[1-9]\d\d|20\d\d", m.group(1))
        said = num2words(int(whole), to="year") if year else num2words(float(whole) if "." in whole else int(whole))
        return said if tail != "s" else said[:-1] + "ies" if said.endswith("y") else said + "s"

    text = re.sub(r"(\d+(?:,\d{3})*(?:\.\d+)?)(st|nd|rd|th|s)?(?![\d])", number, text)
    return text.replace("%", " percent").replace("°C", " degrees").replace("°", " degrees")


@dataclass(frozen=True)
class Language:
    code: str
    name: str
    chars_per_min: int                     # how fast the voice is, for plans made before it exists (English: 912 measured on hand_warmer_en)
    spoken: Callable[[str], str]           # numbers spelled out, for lengths and for the word aligner
    uroman: str                            # the aligner's name for the language
    never_first: frozenset = field(default_factory=frozenset)   # words that must not open a caption page
    never_last: frozenset = field(default_factory=frozenset)    # words that must not close one


LANGUAGES = {
    "hy": Language("hy", "Armenian", 870, hy_numbers.spoken, "hye",
                   frozenset({"է", "են", "էր", "էին", "եմ", "ես", "ենք", "եք", "էի", "էիր", "էինք", "էիք"}),
                   frozenset({"որ", "ու", "և", "իսկ", "բայց", "երբ"})),
    "en": Language("en", "English", 910, _spoken_en, "eng", frozenset(),
                   frozenset(w for s in "a an the and but or that of to in at on for with by is are was were".split() for w in (s, s.capitalize()))),
}


def lang_of(folder: Path) -> str:
    """The language of the film in this folder. A folder with two scripts, or with none, stops everything."""
    found = [c for c in LANGUAGES if (folder / f"beats.{c}.json").exists()]
    if len(found) == 1:
        return found[0]
    if not found:
        raise SystemExit(f"no script in {folder} (beats.hy.json or beats.en.json)")
    raise SystemExit(f"{folder} has two scripts ({', '.join(found)}): one folder is one film in one language, the English one belongs in {folder.name}_en (tools/new_english.py)")


def channel_of(folder: Path) -> str:
    """The channel a folder's posts are on. The webinars and long videos have no script file here: they are the Armenian channel's."""
    return lang_of(folder) if any((folder / f"beats.{c}.json").exists() for c in LANGUAGES) else "hy"


def language(folder: Path) -> Language:
    return LANGUAGES[lang_of(folder)]


def beats_path(folder: Path) -> Path:
    return folder / f"beats.{lang_of(folder)}.json"


def folders(lang: str | None = None, root: Path = SHORTS) -> list[Path]:
    """Every folder with a script, in order of name; `lang` keeps one language."""
    codes = [lang] if lang else list(LANGUAGES)
    return sorted({p.parent for c in codes for p in root.glob(f"*/beats.{c}.json")})
