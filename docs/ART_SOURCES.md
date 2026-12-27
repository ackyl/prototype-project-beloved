# Art sources

All artwork is original and drawn in code with Canvas 2D paths under [src/rendering](../src/rendering/). The game loads no image files for the world, menu or guide. The only image asset is the brass helmet in [beloved.svg](../public/art/beloved.svg), used as the favicon. The paper grain is generated at run time.

Four user-supplied pictures guided the look: ink outlines, dappled giant trees, cobalt night interiors, and figures in tall helmets and patterned robes. Nothing from them is included in the game.

## Fonts

Bundled in [public/fonts](../public/fonts/), each with its license file. All three use the SIL Open Font License 1.1. The files come from the Fontsource npm packages, version 6.0.0.

| Font | Used for |
| --- | --- |
| Londrina Solid | Titles, buttons and names |
| Overlock | Body text and dialogue |
| Courier Prime | Report fields, counters and stamps |

## Earlier art

The December 19, 2026 pixel-art pass used generated WebP environment sheets, a menu hero image and Pixelify Sans. They were removed in the vector pass and remain in git history at commit `5653c94`. The four switchable skins, with Barlow and Space Mono, remain at commit `289fbc6`.
