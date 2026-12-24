Name: w-optics. You own app/src/features/optics/.
Build "Ibn al-Haytham's Bench" (دار الضوء), route /optics, nav 'more': a live 2D ray-tracing bench in the same spirit as the Circuit Workshop.
Elements the user can add, drag and rotate: lamp (point, beam), pinhole screen, flat mirror, concave and convex mirror, glass block, prism with real dispersion
(Cauchy or Sellmeier constants for a named glass), converging and diverging lens, screen that shows the received image. Exact Snell refraction, Fresnel-free but with total
internal reflection. Rays update at 60 fps while dragging.
At least 8 missions solved by the bench state, each with hint, explanation and the historical note tied to a source already listed in
app/src/content/packs/optics.json: light travels straight, camera obscura inverts, equal angles, focus with a concave mirror, bend with glass (Ibn Sahl's ratio),
trap light by total internal reflection, split white light (mark clearly that Newton explained this later; al-Farisi and Theodoric worked on the rainbow), form a sharp image with a lens.
Image subjects are a geometric star or an arch, never a being. Save progress per mission in the store. Show live angles and a small ledger of measurements.
Physics in rays.ts with rays.test.mjs. Dark room by default inside the bench, luminous rays, brass fittings, engraved scale.


CONTINUATION: an earlier agent stopped early and left partial files in the folder you own. Read them first and keep what is good; replace what is not. Everything in the brief still has to be finished.
