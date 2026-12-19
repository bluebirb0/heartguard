# HeartGuard sound effects

The [ElevenLabs session](https://elevenlabs.io/app/flows/wQ7eflDA5knexub3Y2Al) used Sound Effects v2. The game loads local 24 kHz mono PCM WAV files. The selected takes were trimmed, faded and peak matched. The flow loop has a 100 ms crossfade at its seam.

| File | Generation ID | Source range (ms) |
| --- | --- | --- |
| [pulse.wav](../../game/assets/audio/pulse.wav) | `nqeQfecJD6EdByBMEU8g` | 21–196 |
| [dash.wav](../../game/assets/audio/dash.wav) | `7MZU8eRuQdKirdMkf6q2` | 5–300 |
| [click.wav](../../game/assets/audio/click.wav) | `6tomgmjrMUzalUlUQZDa` | 3–112 |
| [place.wav](../../game/assets/audio/place.wav) | `EssQHCR7SdqAhiSUOVjR` | 0–212 |
| [flow.wav](../../game/assets/audio/flow.wav) | `1rv481LOM9XlDOIWSbD6` | 0–7000 |

The mix lives in [audio.ts](../../game/audio.ts). Use the sound button in play or pause to test the master mute. Check a long burst of shots, a failed dash during cooldown, a pickup, destruction of an enemy, and a market purchase. Pause, restart and return to the title to check for a lingering loop. The pulse plays every 0.75 seconds of gameplay.

## Supplied clips

Board numbers follow attachment order. All ranges are milliseconds in the source MP3. Game over stops the flow loop without playing a cue.

| Cue | Source | Cut |
| --- | --- | --- |
| hit | 1 · enemy_hit | 2–175 |
| death | 2 · Tiny bug #4 | 23–290 |
| death2 | 6 · Organic burst #2 | 0–309 |
| shot | 3 · Firing #1 | 28–125 |
| shot2 | 4 · Firing #2 ending 8516 | 28–121 |
| impact | Tiny bug #4 ending 1557 | 11–205 |
| pickup | A subtle glop #3 ending 4965 | 0–120 |
| connect | Wet squelching #1 ending 4459 | 0–315 |
