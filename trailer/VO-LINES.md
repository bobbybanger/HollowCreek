# Voice line manifest — Hollow Creek trailer v6 (pre-production)

Model: ElevenLabs `eleven_v4` (inline audio tags), 1 take per line. Generated Dec 7, 2026 (ET) in ElevenLabs flow `AvDWf2S49Eeq7SIRgdKN`.
Voices are the same three named in `docs/TRAILER.md` / README ("J. Ballen, Blaire Rose, Kelli LaShae as Miss Bernie"); ids were looked up in the workspace voice library by exact name.

| Voice | Voice ID | Used for |
|---|---|---|
| Kelli LaShae (Warm Southern Narrator) | `Z5JpFCNFIz8Nhe4KEikq` | Miss Bernie |
| J. Ballen (Southern Storyteller) | `2LxhCRvenFtT95JOekmF` | Sheriff Boone, Night Watch radio host, the Double, the clerk (player) |
| Blaire Rose (Calm & Friendly Narrator) | `E819nNJEjUWvUHA3lfDl` | Miss Dess (landline) |

Male voice lines (J. Ballen) get **-2.5 semitones** in the final mix, as in v1–v5 (`tools/build_premix.py` shows the filter). Final mix: crisp EQ, no reverb, heavy sidechain on the score. Radio line: add AM band-pass (300–3400 Hz) + crackle. Dess line: phone band-pass.
Old trailers used "terrified source take, then speech-to-speech". These are direct TTS takes with audio tags; if any line reads too clean in the cut, re-do it through speech-to-speech with a recorded source take.

| File | Character | Voice | Line (as generated) | Dur (s) | Gen ID | Cue in SHOTLIST |
|---|---|---|---|---|---|---|
| vo/bernie_00_rules.mp3 | Miss Bernie | Kelli LaShae | [warm, quiet, a little ominous] Nobody wrote the rules down, baby. They don't need writing. | 3.97 | 7CcYLyIz6r7Qg6DQnyJT | 0:18.4 |
| vo/bernie_01_broom.mp3 | Miss Bernie | Kelli LaShae | [low, warm, urgent] Broom by the door, baby. Straws up. Don't ask me why. Just do it. | 4.60 | 0Peal2aymxjxwHA18xxV | 0:23.0 |
| vo/radio_01_nightwatch.mp3 | Night Watch (radio) | J. Ballen | [solemn, steady, radio announcer reading a notice] A day of prayer for our seven. October twenty-seventh, nineteen sixty-eight. Hattie Rawls. Floyd Mayfield. Wendell Boone. And the seventh... [voice trails off] | 11.31 | HxQ0HvkYl9VA45q5TF5c | 0:31.0 |
| vo/bernie_03_count.mp3 | Miss Bernie | Kelli LaShae | [hushed, ominous] This valley keeps count. It always has. | 3.71 | 5NLVyCdAV2OK9Sx5UMLx | 0:42.4 |
| vo/boone_01_clerk.mp3 | Sheriff Ray Boone | J. Ballen | [tired, courteous, slow, low] You're the Route 9 clerk. Anything worth writing down? | 3.97 | h3DqkpTj8SrsBCG6t1Es | 0:46.7 |
| vo/boone_02_didnt.mp3 | Sheriff Ray Boone | J. Ballen | [flat, quiet, resigned] Didn't think so. | 1.88 | nqQQFPeORyDiDYCArPP1 | 0:51.0 |
| vo/bernie_02_hours.mp3 | Miss Bernie | Kelli LaShae | [quiet, certain, weighty] You don't keep it out, baby. You keep the same hours. So it knows where the edge is. | 5.88 | xBxvgxxsDT4ngDPuNHuR | 0:52.8 |
| vo/dess_01_landline.mp3 | Miss Dess (1 AM call) | Blaire Rose | [warm, worried, on a phone line, late at night] You eating, baby? Check your door. | 2.77 | MPnSSgBeIzgoTHeDMMhz | 1:00.0 |
| vo/bernie_04_hide.mp3 | Miss Bernie | Kelli LaShae | [urgent whisper, frightened] Down. Get down behind the counter. Don't breathe. Don't you look at it. | 4.83 | M3JEYwEkqrdVNGb7SMF1 | 1:06.3 |
| vo/bernie_05_stay.mp3 | Miss Bernie | Kelli LaShae | [barely audible whisper, shaking] Stay down till I say. | 2.51 | 8gCxRNsYEUe6QxwO7MOP | 1:11.4 |
| vo/player_01_hide.mp3 | The clerk (player) | J. Ballen | [terrified whisper, shaking breath] Please. Please don't turn around. | 2.77 | P1Tu7fUyIs4itz2Q6EKk | 1:17.2 |
| vo/player_02_run.mp3 | The clerk (player) | J. Ballen | [panting, terrified, running] Go. Go, go, go! | 4.28 | E6tTsqMrCMiA4BhTS8Ay | 1:20.4 |
| vo/double_01_till.mp3 | The Double (clerk at the register) | J. Ballen | [flat, empty, no emotion, almost a whisper] Count the till twice. | 1.80 | mO9oH3RP66FQ49GmArwr | 1:33.2 |

Notes
- Canon sources: Bernie rules (STORY §5: "Broom stays straws-up", "keep the same hours so it knows where the edge is" is Earl's N4 line, given to Bernie for the trailer), Night Watch notice and six names (STORY §4 1968 clerk; the 7th name is withheld), Boone (STORY N3 / ACT2 D1), Dess (STORY N2 landline), the Double (ACT2 N1 "Count the till twice").
- Not generated on purpose (spoilers / no hook yet): "Morning, baby" to the figure (Act I ending), Earl lines, Dale.
- The Double has one voice take; if the player character gets a gendered voice later, regenerate this one line.
