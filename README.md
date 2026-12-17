# MarmaladeSkies-ShadertoyPack

Community Shadertoy conversions for [MarmaladeSkies](https://github.com/shadoh420/MarmaladeSkies) (Tribes 1.40), adapted to native 360° 3D Tribes camera rays (`vRay`), horizon fog blending, and subtle audio reactivity.

[Watch showcase video (`shadertoy.mp4`)](https://github.com/shadoh420/MarmaladeSkies-ShadertoyPack/raw/main/shadertoy.mp4)

## Install

1. Copy any `.frag` files into your Tribes `plugins\MarmaladeSkies\` folder.
2. Start Tribes 1.40 (or run `MarmaladeSkies::Reload();` in-game).

Use MarmaladeSkies 0.7.0 or newer. Older versions draw these skies at a low, fixed resolution.

## Shaders & Attribution

All shaders are derivative works adapted from Shadertoy under **CC-BY-NC-SA-4.0** (modified for Tribes 3D `vRay` projection, performance, horizon fog, and audio reactivity):

| File | Original | Author | License |
|---|---|---|---|
| `base_warp_fbm.frag` | [Base warp fBM](https://www.shadertoy.com/view/tdG3Rd) (2019-10-10) | trinketMage | CC-BY-NC-SA-4.0 |
| `ring_planet.frag` | [Ring planet](https://www.shadertoy.com/view/NclfRN) (2026-12-14, AI assisted) | fpiaggio | CC-BY-NC-SA-4.0 |
| `cloud_raymarching.frag` | [Cloud raymarching](https://www.shadertoy.com/view/WslGWl) (2019-02-10) | edo_m18 | CC-BY-NC-SA-4.0 |
| `dive_to_cloud.frag` | [Dive to Cloud](https://www.shadertoy.com/view/ll3SWl) (2016-12-18) | lise | CC-BY-NC-SA-4.0 |

## License

[CC-BY-NC-SA-4.0](LICENSE) — Attribution-NonCommercial-ShareAlike 4.0 International.
