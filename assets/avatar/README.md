# Avatar assets — how to swap in the real ones

The layout and animation never need to change. Replace files, keep the names.

| File | Now | Replace with |
|---|---|---|
| `hero-still.webp` | placeholder (from Homepage.pdf) | Your front-facing still, transparent background |
| `hero-wave.mp4` | missing → a 👋 stand-in plays | The wave clip, stacked-alpha MP4 (Claude converts it) |
| `footer-still.webp` | from Homepage.pdf | Keep, or a new peek pose |
| `footer-wave.mp4` | missing → a little hop plays | Optional footer wave clip |

## What adapts automatically

- **Any image size.** The hero reads the still's width/height and resizes its frame to match, so a taller or wider still won't stretch or crop.
- **Clip present or not.** If `hero-wave.mp4` exists it plays; if it's missing or too slow (see `clipTimeout` in `js/site-config.js`) the greeting continues without it.

## What you may want to tweak (all in `index.html`, on the `[data-avatar]` element)

```html
<div class="avatar" data-avatar
     data-wave-src="assets/avatar/hero-wave.mp4"
     data-placeholder-wave="true"            ← set to "false" once the real clip is in
     style="--bubble-x: 66%; --bubble-y: 2%;">  ← move the "Hi!" bubble next to her head
```

Timing (when the bubble leaves, when the text starts) lives in `js/site-config.js → hero`.

## Rules for the clip so the hand-off is invisible

1. The clip's **first frame and last frame are the still**, pixel for pixel
   (Kling / Runway / Veo: use *first frame + last frame*, upload the same still for both).
2. **Static camera**: no zoom, pan or reframing.
3. Same framing as the still.
4. Solid **#00FF00** background (nothing green on her).
5. Hero clip 3.5–4 s (wave 3–4 times). Footer clip 1.5–2 s.
6. Highest-quality export (1080p+ MP4/MOV).

Suggested prompt:
> The character smiles warmly at the camera, raises her right hand and waves gently side to side four times, then lowers her hand back to the starting pose. Static camera, no camera movement, solid green background, smooth natural motion.

## Converting a clip (Claude does this when the raw clip arrives)

```bash
ffmpeg -i raw-wave.mp4 -filter_complex "[0:v]chromakey=0x00FF00:0.12:0.06,despill=green,scale=820:-2,format=rgba,split[c][a];[c]format=rgb24[cc];[a]alphaextract,format=rgb24[m];[cc][m]vstack" -c:v libx264 -pix_fmt yuv420p -crf 22 -preset slow -movflags +faststart -an hero-wave.mp4
```
