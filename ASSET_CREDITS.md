# Asset credits

No third-party 3D assets have been integrated yet. The initial prototype uses procedural placeholder geometry generated at runtime. Every external asset added later must be listed here with its author, source URL, license, and any required attribution.

## Temporary player car — Blue Sports Car

- Source: https://mint.gg/free-3d-models/blue-sports-car
- File: `assets/cars/blue-sports-car.glb`
- License: CC0 1.0 Universal (commercial use, modification and redistribution permitted without attribution).
- Published facts: 19,092 triangles, one mesh, one material, three embedded textures, approximately 1.8 MB.
- Imported at runtime by Babylon.js as the temporary player vehicle. The procedural placeholder remains as a fallback if the model cannot load.
- Important limitation: the standard GLB is a static single-mesh model; wheel animation and steering require a separate drivable variant or a later replacement model. This asset is temporary and will be replaced by the selected Supra when its model file is available.

## Integrated game-ready player car

- Source: https://vinish.dev/free-3d-models/premium-vehicles
- Model: Mid-Engine Supercar by vinish.dev.
- File: `assets/cars/mid-engine-supercar.glb` (8,603,100 bytes).
- License: CC BY 4.0; attribution required in the game credits.
- Verified GLB 2.0, 30 meshes, 36 nodes; independently named `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`, plus `Steering_Wheel` and LOD wheel sets.
- The source model includes full interior, engine bay, LOD scenes and collision scene; current Babylon integration loads the default high-detail scene and animates the four wheel nodes. LOD/collision scene selection remains to be wired into runtime.

## Road surface texture

- Source: https://polyhaven.com/a/asphalt_02
- Author: Rob Tuytel.
- Files: `public/assets/textures/asphalt_02_*_2k.jpg` (diffuse, OpenGL normal and roughness).
- License: CC0 1.0 Universal.
