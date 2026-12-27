# Project Beloved — Audio licenses

## Current sources

The game's sound effects are synthesized in [sound.ts](../src/game/sound.ts) using Web Audio.

**Regression Waltz** is an original instrumental loop composed and synthesized for Project Beloved: a slow waltz for kalimba, glass bells, ocarina, a tuba-like bass and a warm pad, at 76 BPM, with the drift of a worn tape. It contains no third-party samples. [tools/score.mjs](../tools/score.mjs) renders it from code to [public/audio/regression-waltz.mp3](../public/audio/regression-waltz.mp3). It replaced *Garden Steps*, which remains in git history at commit `289fbc6`.

## Adding licensed audio

Record the source, author, license version, and attribution for any audio files added to the game. Keep the mute behavior for new cues.
