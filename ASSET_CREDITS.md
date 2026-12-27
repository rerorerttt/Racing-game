# Asset credits

No third-party 3D assets have been integrated yet. The initial prototype uses procedural placeholder geometry generated at runtime. Every external asset added later must be listed here with its author, source URL, license, and any required attribution.

## Temporary player car — Blue Sports Car

- Source: https://mint.gg/free-3d-models/blue-sports-car
- File: `assets/cars/blue-sports-car.glb`
- License: CC0 1.0 Universal (commercial use, modification and redistribution permitted without attribution).
- Published facts: 19,092 triangles, one mesh, one material, three embedded textures, approximately 1.8 MB.
- Imported at runtime by Babylon.js as the temporary player vehicle. The procedural placeholder remains as a fallback if the model cannot load.
- Important limitation: the standard GLB is a static single-mesh model; wheel animation and steering require a separate drivable variant or a later replacement model. This asset is temporary and will be replaced by the selected Supra when its model file is available.
