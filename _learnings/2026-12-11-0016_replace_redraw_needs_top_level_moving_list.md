# A drawing that replaces its parts every frame needs the scene to pass top-level mobjects to the camera

**Symptom:** in the glasses_lenses scene (2026-12-10), first with `always_redraw`: while the side-view eye looked up
with its dashed gaze line, the mountain next to it vanished and the gaze line showed only 2-3 of its dashes (15 fps
render, 106.2 s). The frames before (no gaze line) were whole.

**Cause 1 (known):** `always_redraw` copies the new drawing in with `become()`, and the drawing added the gaze line
only `if abs(ang) > 0.05` (also a correcting lens, blur copies). become() mis-styles a family whose size changes:
see `2026-12-09-0958_become_needs_constant_structure.md`.

**Tried:** a `live_redraw(fn)` that replaces the box's child every frame (`m.remove(*m.submobjects); m.add(fn())`)
instead of become(). The glitch went, but the eye's glance up was not drawn at all: frames during the 0.9 s
animation all showed the start pose, and the glance down appeared only as a jump after its animation ended.

**Cause 2:** `KitScene.get_moving_and_static_mobjects` returns the scene's *parts with points*, extracted once when
an animation starts; the renderer draws that list every frame. The parts that live_redraw creates during the
animation are not in it, and the old, detached parts keep being drawn.

**Fix (scenes/glasses_lenses.py):** the scene overrides it to return the top-level mobjects,
`return list_update(self.mobjects, self.foreground_mobjects), []`; the camera then expands the families (and sorts by
z-index) on every frame, so the new parts are seen. Checked on a contact-beat render: the eye glances up with the gaze
line and the mountain stays. Use the pair (live_redraw + this override) for any per-frame drawing whose parts come
and go; keep always_redraw only for drawings with a fixed number of parts.
