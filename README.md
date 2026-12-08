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

The RAE 2822 flight-speed slider covers Mach 0 to 1.5 in increments of 0.001. The reference fields are at Mach 0.30, 0.60, 0.729, 0.88, 0.96, 1.00, 1.05, 1.10, 1.20 and 1.50 for five wing angles (−2°, 0°, 2.31°, 5° and 8°). At those conditions the viewer displays the stored results. At intermediate speeds it aligns the neighboring fields and linearly interpolates local Mach, pressure coefficient and velocity in freestream sound-speed units. Below Mach 0.30, local Mach and dimensional tracer velocity scale toward zero using the first case’s flow pattern and low-speed pressure coefficient. At rest, motion stops and the pressure-coefficient legend is hidden.

The Mach 0.729, 2.31° field comes from the NASA WIND PLOT3D solution. The other 49 fields were computed for this viewer with steady two-dimensional SU2 8.6.0 Euler simulations on the 13,937-node RAE 2822 mesh, with a slip wall, far-field boundary and ideal air at γ = 1.4. Each published SU2 case reached a log₁₀ RMS density residual of −7. Most used a second-order limited Roe flux. At Mach 0.729 the 5° case used JST and the 8° case used first-order Roe. The inviscid fields omit boundary layers and separation. [NASA reference case and data](https://www.grc.nasa.gov/WWW/wind/valid/raetaf/raetaf01/raetaf01.html) · [SU2 mesh](https://github.com/su2code/TestCases/blob/master/rans/rae2822/mesh_RAE2822_turb.su2)

At Mach 1.50 and 2.31°, a sample just behind the nose shock gave local Mach ≈ 0.72 and a static pressure ratio of ≈ 2.46. The ideal normal-shock relations at Mach 1.50 give 0.701 and 2.458, respectively. This checks the near-normal part of the shock. The oblique portions and the rest of the plotted flow come from the numerical solution. [NASA normal shocks](https://www.grc.nasa.gov/www/k-12/airplane/normal.html) · [NASA oblique shocks](https://www.grc.nasa.gov/www/k-12/airplane/oblique.html)

Each lossless angle atlas stores the original nine moving-air cases as horizontal strips followed by the Mach 1.05 case. The left tile encodes local Mach (0–2.5) and pressure coefficient (−2 to +2) in red and green. The right tile encodes the two wind-axis velocity components divided by freestream speed (−0.5 to 2.5 and −1 to +1). The registration image records horizontal correspondences between adjacent reference fields. These align compression fronts and account for the airfoil geometry and different camera widths. The view widens smoothly near Mach 1.05. The bow-shock leader marks the resolved centerline transition at reference cases where it is visible and its estimated location between them.

Journal and conference publication titles link to their records.
