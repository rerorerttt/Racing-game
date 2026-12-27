# Infinite Racer

A browser-based 3D endless driving game built with Babylon.js and Vite. The project is being developed toward a complete arcade street-racing game; the current repository is an evolving playable prototype, not a finished release.

## Run
```bash
npm install
npm run dev
```

## Controls
- W / Up: accelerate
- S / Down / Space: brake
- A / Left and D / Right: steer
- C: cycle camera distance
- Esc: pause
- Touch controls appear on narrow screens.

## Implemented foundation
- Babylon.js 3D scene with a continuously curved road generated from one shared centerline.
- Streamed road segments and pooled roadside objects, so the driving space can extend indefinitely without retaining every past segment.
- District cycling between urban blocks and greener roadside sections.
- Basic acceleration, braking, lateral grip, road-edge response and collision response against traffic.
- Traffic vehicles are cloned from the currently loaded car asset.
- Day/night lighting and fog cycle.
- HUD with speed, gear and RPM bar; synthesized engine and tyre sounds.
- Desktop and touch input, pause and three camera distances.
- Runtime GLB loading with a visible fallback if the model fails to load.

## Still required before calling this a finished game
The current driving model is custom arcade handling, not a validated full vehicle simulation. The world still needs authored road junctions and branching route logic, richer city and countryside asset sets, varied traffic and opponent AI, proper suspension and tyre-force physics, damage, race modes, audio design, menus, settings, save data, and performance profiling on target hardware. These are being added and tested incrementally.

## Asset policy
Vehicle and environment assets must have documented redistribution rights. Sources and required attribution are recorded in `ASSET_CREDITS.md`; the player car requires a CC BY 4.0 attribution. The current player car is a high-detail game-ready supercar with separate wheel nodes. Its source requires CC BY 4.0 attribution, recorded in `ASSET_CREDITS.md`.
