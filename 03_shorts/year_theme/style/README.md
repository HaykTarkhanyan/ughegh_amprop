# The red thread: style sketches (27 December 2026)

- `styles.py`: the four style frames shown to Aik (thread, line, paper, print); he picked the thread. Writes `styles/<name>.html`.
- `anim.py`: the moving test, a page with `draw(t)` for t = 0 to 9 s; imports the parts from `styles.py`. Writes `styles/anim.html`.

Serve `styles/`, call `draw(i / 12)` in a browser at 720 x 1280 and take a picture per step (108 pictures, about 35 s in two tabs), then join them with ffmpeg at 12 pictures a second. Sketches, not the final scene: the real one goes into the Shorts' own renderer.
