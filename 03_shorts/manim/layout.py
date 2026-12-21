"""The one layout of every new Short (Aik, 2026-12-22, DECISIONS #73), in Remotion pixels on the 1080x1920 frame.

Everything shares the frame's centre line. The picture keeps equal margins left and right, which also keeps it clear of
the like / comment / share buttons: on YouTube's phone page they cover x >= 954, and only the lower part of the video
(measured 2026-12-22). A scene takes this layout with HOUSE_LAYOUT = True (new_scene.py writes it); older scenes
keep their own numbers. Read by paper.ShortScene, new_scene.py, beat_sheet.py and house_check.py, so a change here reaches
all of them. No imports: tools outside the Manim environment read it too.
"""
CX = 540                      # the centre line of picture, title, source card and captions
PIC_X0, PIC_X1 = 140, 940     # the picture stays between these (800 px wide)
PIC_Y0, PIC_Y1 = 170, 1180    # title at the top, source card at the bottom
SOURCE_Y = 1150               # the source card (brain_kit.src_pill), right above the captions
CAP_TOP = 1270                # the captions' first line (Aik, 2026-12-20: "a bit lower"; older scenes: 1210)
OLD_CAP_TOP = 1210            # overlay.py's default, for every scene without HOUSE_LAYOUT
BUTTONS_X0, BUTTONS_Y0 = 950, 900  # the platforms' buttons: right of x, below y (the height in the apps is an estimate)


def caption_band(cap_top: int) -> tuple[int, int]:
    """Where captions can be drawn: nothing else belongs there (two lines plus the highlighter)."""
    return cap_top - 20, cap_top + 210
