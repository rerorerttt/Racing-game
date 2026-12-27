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
- Streamed road segments, pooled roadside objects and optional side roads that diverge and merge, allowing the route to continue indefinitely.
- Long urban and green districts that cycle as the player advances.
- Four detailed game-ready vehicle models: a player supercar plus three distinct traffic vehicles. All four have separate wheel nodes; player steering and wheel rotation are animated.
- CC0 asphalt and countryside-ground diffuse and normal maps.
- Directional sunlight with dynamic soft shadows on the road, vehicles and roadside geometry.
- Basic acceleration, braking, lateral grip, road-edge response and collision response against traffic.
- Day/night lighting and fog cycle.
- HUD with speed, gear and RPM bar; synthesized engine and tyre sounds.
- Desktop and touch input, pause, three camera distances and an in-game asset credits panel.
- GitHub Actions build with checks that the player/traffic GLBs and terrain textures are included in the production output.

## Still required before calling this a finished game
The current driving model is custom arcade handling, not a validated full vehicle simulation. The world still needs a larger authored junction network and more meaningful route differences, richer city and countryside asset sets, more varied traffic and opponent AI, proper suspension and tyre-force physics, damage, race modes, designed audio, menus, settings, save data, and performance profiling on target hardware. These are being added and tested incrementally.

## Asset policy
Vehicle and environment assets have documented redistribution rights. See `ASSET_CREDITS.md` and the in-game Credits panel. Vehicle models require CC BY 4.0 attribution; Poly Haven textures are CC0.
