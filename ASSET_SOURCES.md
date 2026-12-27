# Candidate 3D asset sources

These are candidate sources researched on 2026-12-28. An item is not considered integrated until its actual downloaded file, materials, scale, rig/animation setup, and redistribution terms have been checked.

## Vehicle candidates

- **3DAssets.dev — Hot hatch (Car Park and Road Vehicle Fleet)**  
  https://3dassets.dev/assets/car-park-and-road-vehicle-fleet-hot-hatch-6b2d198f  
  The listing identifies a 31,516-triangle GLB, 8 materials, 8 animations (including steering and wheel roll), and CC0 1.0. Candidate for a traffic vehicle or an early player-car integration test. The model still needs visual inspection and runtime testing.

- **Mint — realistic modern cars**  
  https://mint.gg/free-3d-models/collection/modern-cars/realistic  
  The collection advertises textured PBR GLB vehicles under CC0 1.0. Individual models must be inspected before selection.

- **Mint — realistic sports cars**  
  https://mint.gg/free-3d-models/collection/sports-cars-and-supercars/realistic  
  Candidate source for player and opponent cars. Choose only models with suitable proportions, textures, and acceptable polygon/texture budgets.

## Environment candidates

- **Poly Haven**  
  https://polyhaven.com/  
  HDRIs, PBR textures, and selected 3D models. The publisher states that its assets are CC0: https://polyhaven.com/license

## Integration rules

- Do not use paid-only assets or assets with unclear redistribution permissions.
- Keep a record of the author, exact asset page, license, and required attribution.
- Prefer GLB/glTF with PBR textures for Babylon.js.
- Check scale, origin, wheel pivots, collision shape, material count, texture resolution, and animation clips before integration.
- Use optimized LOD variants or simplified collision meshes where available.
