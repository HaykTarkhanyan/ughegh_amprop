# Guide overlays on a design preview get read as part of the design

**Symptom:** for the Facebook cover, the review page drew Facebook's overlays on top of each design by default: a
white circle where the profile picture sits (bottom centre) and yellow dashed lines for the phone crop. Hayk read the
circle as a design element ("no bubble pls" meant the white circle, not the pink dots) and the dashed lines as
something cutting his doodles; a whole round went to the wrong change.

**Cause:** an overlay drawn over the image at full strength looks like content, especially to someone seeing the page
for the first time; the note above the images explaining them was not read.

**Consequence / rule:** show designs clean; put guides behind a toggle that starts off, labelled with what they are
("Show / hide Facebook overlays"), as `03_shorts/assets/brand/make_banner_review.py` does since round 3. Check the
constraints yourself (measure the boxes) instead of asking the owner to read guides.

Related facts measured that day: Facebook shows one cover image on computers (about 820 x 312) and phones (about
640 x 360, sides cropped) per several third-party guides; at a wide window the new Page layout puts the profile
picture below the cover at the left, at a narrow one it overlaps the cover's bottom centre.
