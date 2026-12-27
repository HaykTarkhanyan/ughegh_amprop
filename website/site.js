// The YouTube player loads only after a tap; until then nothing is requested from YouTube.
document.addEventListener("click", (ev) => {
  const a = ev.target.closest("a[data-yt]");
  if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault();
  const box = document.createElement("div"), f = document.createElement("iframe");
  box.className = "frame" + (a.classList.contains("land") ? " land" : "");
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&playsinline=1&rel=0`;
  f.title = a.getAttribute("aria-label");
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin";
  box.append(f);
  a.replaceWith(box);
  box.scrollIntoView({ block: "center" });
  f.focus();
});

// A scheduled video opens by itself once its time has come.
for (const c of document.querySelectorAll("[data-at]")) {
  if (Date.now() >= Date.parse(c.dataset.at)) {
    c.href = c.dataset.href;
    c.classList.remove("soon");
    c.querySelector("b").remove();
  }
}

for (const b of document.querySelectorAll("[data-share]")) {
  if (!navigator.share && !navigator.clipboard) continue;
  b.hidden = false;
  b.onclick = async () => {
    const url = document.querySelector("link[rel=canonical]").href;
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); } catch (err) { if (err.name !== "AbortError") throw err; }
    } else {
      await navigator.clipboard.writeText(url);
      b.textContent = "Հղումը պատճենված է";
    }
  };
}
