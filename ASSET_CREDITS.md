# Asset credits

No third-party 3D assets have been integrated yet. The initial prototype uses procedural placeholder geometry generated at runtime. Every external asset added later must be listed here with its author, source URL, license, and any required attribution.

## Temporary player car — Blue Sports Car

- Source: https://mint.gg/free-3d-models/blue-sports-car
- File: `assets/cars/blue-sports-car.glb`
- License: CC0 1.0 Universal (commercial use, modification and redistribution permitted without attribution).
- Published facts: 19,092 triangles, one mesh, one material, three embedded textures, approximately 1.8 MB.
- Imported at runtime by Babylon.js as the temporary player vehicle. The procedural placeholder remains as a fallback if the model cannot load.
- Important limitation: the standard GLB is a static single-mesh model; wheel animation and steering require a separate drivable variant or a later replacement model. This asset is temporary and will be replaced by the selected Supra when its model file is available.

## Temporary model in the current prototype

- Source: https://mint.gg/free-3d-models/blue-sports-car
- File: `assets/cars/blue-sports-car.glb`
- License: CC0 1.0 Universal.
- 19,092 triangles, one mesh, one material, three embedded textures, approximately 1.8 MB.
- This is a static temporary model. It has no separate wheel nodes or animation in the downloaded GLB; the drivable variant is a separate download and is not yet integrated.

## Candidate game-ready replacement

- Source: https://vinish.dev/free-3d-models/premium-vehicles
- Candidate: Mid-Engine Supercar (142,449 triangles, 8.2 MB).
- The publisher describes separate wheel and steering nodes, full interior, engine bay, LOD scenes and collision shapes.
- License: CC BY 4.0; attribution required.
- Download and file validation are in progress. Do not treat this candidate as integrated until the GLB is present in `assets/cars` and its wheel nodes are verified.
