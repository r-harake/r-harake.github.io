# Rawad Al Harake · Aeronautical Engineering

The portfolio is a static website published by GitHub Pages from `docs/` on `main`. Open `docs/index.html` locally to review changes. The single-file `portfolio-preview.html` includes the styles, scripts and images for offline review.

## Previous design and rollback

[Review the previous design online](https://r-harake.github.io/archive/pre-redesign/) or [open its archived source on GitHub](https://github.com/r-harake/r-harake.github.io/tree/archive/before-figure-redesign-2026-12-08). The archive points to commit `dafd93f3200568f09a81fc91930bfd4144eb7ef8`, which GitHub Pages deployed before this redesign.

To restore the previous site, use **Revert** on the merged redesign pull request and merge the resulting rollback pull request. The separate archive branch preserves the original source and standalone preview after a rollback. Keep the published `docs/archive/pre-redesign/` snapshot intact when updating the new site.

## Updating the portfolio

Edit the text, project figures, publication entries and contact links in `docs/index.html`. Put public-ready, optimized images in `docs/assets/`. The portfolio uses image descriptions and captions to distinguish design renders, research illustrations and analysis results.

The page layout is in `docs/style.css`, and the university project layouts are in `docs/projects.css`. The surface-pressure demonstration has its own `wing.js` and `wing.css`. The responsive navigation, publication rows, comparison viewers and project figures are styled in `docs/portfolio.css`. Their controls live in `docs/interaction.js`.

## Image and research credits

The green-and-white wildfire UAV scene is an enhanced design rendering from the BSc project. The agricultural UAV figure uses the original CAD screenshot as its base. Only the interior of the fuselage was edited. The equipment detail illustrates the forward 6S battery, integral crop-liquid bay, a sleeved harness with sealed penetrations, the flight controller and GPS/compass, the telemetry radio and RC receiver, and the wiring to the tail controls. The composite valve rendering is based on the team’s closed-valve CAD assembly. The report’s surface-ply comparison graph appears alongside it. Piero supplied the Jet I and Jet III gallery views, with links to the original galleries beneath the images. The dragonfly image is an editorial illustration. Each flapping-wing video pairs the three-dimensional view with a spanwise cross-section from the same frames of the supplied Re = 100 vorticity sequence. The enclosure schematic is the original Figure 1 from the authors’ manuscript. Both enclosure plot collections use native Fluent contours supplied by Rawad. The cabin engineering entry uses representative exterior photographs, with individual credits and licenses.

The airfoil viewer uses two reference CFD fields for the RAE 2822. Other settings interpolate or extrapolate from them for illustration. [NASA subsonic case](https://www.grc.nasa.gov/WWW/wind/valid/raetaf/raetaf02/raetaf02.html) · [NASA transonic case](https://www.grc.nasa.gov/WWW/wind/valid/raetaf/raetaf01/raetaf01.html). Journal and conference publication titles link to their records.
