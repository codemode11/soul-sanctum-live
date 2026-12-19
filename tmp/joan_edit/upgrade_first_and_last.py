import os, subprocess

FPS = 30
W, H = 1080, 1920
BG = "#0A0A07"
GOLD = "#D0B379"
GOLD_LINE = "#615030"
BORDER_COLOR = "#463B27"
IVORY = "#F7F2E8"
IVORY_SOFT = "#E9E1D2"
MUTED = "#A79C87"
COUNTER_COLOR = "#C8BEA9"

FONT_DISPLAY = "/usr/share/fonts/truetype/noto/NotoSerifDisplay-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf"
FONT_ITAL = "/usr/share/fonts/truetype/noto/NotoSerif-Italic.ttf"
MASTHEAD = "public/images/soul-sanctum-masthead-gold.png"
SRC = "public/assets/aistudio/SANT_JOAN_DE_LES_ABADESSES_8d7c4992.mp4"

# 1. Create RGBA Hero First Frame Overlay (transparent over y=26..1380 video zone with smooth top & bottom gradients + typography)
OVERLAY_PNG = "tmp/joan_edit/hero_overlay.png"
subprocess.run([
    "convert", "-size", f"{W}x{H}", "xc:none",
    # Outer obsidian margin (around 26,26..1054,1894)
    "-fill", BG,
    "-draw", f"rectangle 0,0 {W},26",
    "-draw", f"rectangle 0,{H-26} {W},{H}",
    "-draw", f"rectangle 0,0 26,{H}",
    "-draw", f"rectangle {W-26},0 {W},{H}",
    # Top dark vignette over hero video for masthead & counter legibility
    "(", "-size", "1028x230", "gradient:#0A0A07F0-#0A0A0700", ")", "-geometry", "+26+26", "-compose", "Over", "-composite",
    # Bottom gradient transition into solid obsidian lower third
    "(", "-size", "1028x440", "gradient:#0A0A0700-#0A0A07FF", ")", "-geometry", "+26+940", "-compose", "Over", "-composite",
    "-fill", BG, "-draw", "rectangle 26,1380 1054,1894",
    # Gold outer hairline border (matches Ivorra!)
    "-fill", "none", "-stroke", BORDER_COLOR, "-strokewidth", "2",
    "-draw", f"rectangle 26,26 {W-26},{H-26}",
    # Top-left Soul Sanctum masthead + Top-right counter
    "(", MASTHEAD, "-resize", "252x", ")", "-gravity", "NorthWest", "-geometry", "+58+58", "-compose", "Over", "-composite",
    "-stroke", "none", "-font", FONT_REG, "-pointsize", "22", "-kerning", "3.5",
    "-fill", COUNTER_COLOR, "-gravity", "NorthEast", "-annotate", "+60+60", "01 / 12",
    # Lower-third hero typography (matches ivorra_01s.jpg & santarem_01s.jpg)
    "-font", FONT_REG, "-pointsize", "19", "-kerning", "4.4",
    "-fill", GOLD, "-gravity", "North", "-annotate", "+0+1250", "EUCHARISTIC MIRACLE OF 1251  ·  CATALONIA, SPAIN",
    "-font", FONT_DISPLAY, "-pointsize", "54", "-kerning", "1.1",
    "-fill", "#000000CC", "-gravity", "North", "-annotate", "+2+1314", "THE INCORRUPT HOST OF",
    "-annotate", "+2+1378", "SANT JOAN DE LES ABADESSES",
    "-fill", IVORY, "-gravity", "North", "-annotate", "+0+1312", "THE INCORRUPT HOST OF",
    "-annotate", "+0+1376", "SANT JOAN DE LES ABADESSES",
    "-stroke", GOLD_LINE, "-strokewidth", "1.5",
    "-draw", "line 486,1468 594,1468",
    "-stroke", "none", "-font", FONT_ITAL, "-pointsize", "28", "-kerning", "0.3",
    "-fill", IVORY_SOFT, "-gravity", "North", "-annotate", "+0+1496", "The Most Holy Mystery — Girona, Spain.",
    "-font", FONT_REG, "-pointsize", "29", "-kerning", "0.2",
    "-fill", IVORY_SOFT, "-gravity", "North",
    "-annotate", "+0+1592", "In the foothills of the Pyrenees, in the town of",
    "-annotate", "+0+1638", "Sant Joan de les Abadesses, Spain, a small monastery",
    "-annotate", "+0+1684", "church preserves the memory of an extraordinary discovery.",
    "-font", FONT_REG, "-pointsize", "17", "-kerning", "3.8",
    "-fill", MUTED, "-gravity", "North", "-annotate", "+0+1842", "MONASTERY OF SANT JOAN DE LES ABADESSES  ·  GIRONA, SPAIN",
    "-depth", "8", f"PNG32:{OVERLAY_PNG}"
], check=True)
print("Built hero_overlay.png")

# 2. Render upgraded seg_01.mp4 (0.00 -> 12.50s = 375 frames) with moving portrait-cropped nave + hero overlay
SEGS = "tmp/joan_work/segs_v2"
nf1 = round(12.50 * FPS)
subprocess.run([
    "ffmpeg", "-y", "-v", "warning",
    "-ss", "0", "-t", "12.50", "-i", SRC,
    "-loop", "1", "-framerate", str(FPS), "-t", "12.50", "-i", OVERLAY_PNG,
    "-filter_complex",
    "[0:v]fps=30,crop=712:400:4:440,crop=304:400:390:0,scale=1028:1353:flags=lanczos,unsharp=3:3:0.35:3:3:0.0,pad=1080:1920:26:26:#0A0A07[bg];"
    "[bg][1:v]overlay=0:0:shortest=1,fade=t=in:st=0:d=0.45,format=yuv420p[v]",
    "-map", "[v]", "-frames:v", str(nf1), "-r", str(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
    "-crf", "21", "-preset", "veryfast", "-g", "30", "-pix_fmt", "yuv420p",
    f"{SEGS}/seg_01.mp4"
], check=True)
print("Upgraded seg_01.mp4")

# 3. Render crisp seg_21.mp4 (180.17 -> 190.65s) and upgraded seg_22.mp4 (190.65 -> 193.50s)
f21_0 = round(180.17 * FPS)
f21_1 = round(190.65 * FPS)
nf21 = f21_1 - f21_0
dur21 = nf21 / FPS
t21_0 = f21_0 / FPS
subprocess.run([
    "ffmpeg", "-y", "-v", "error",
    "-loop", "1", "-framerate", str(FPS), "-t", f"{dur21:.4f}", "-i", "tmp/joan_work/cards/card_21.png",
    "-ss", f"{t21_0:.4f}", "-t", f"{dur21:.4f}", "-i", "tmp/joan_work/vid_clean.mp4",
    "-filter_complex", f"[0:v][1:v]overlay=70:508:shortest=1,fade=t=out:st={max(0, dur21 - 0.18):.3f}:d=0.18,format=yuv420p[v]",
    "-map", "[v]", "-frames:v", str(nf21), "-r", str(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
    "-crf", "21", "-preset", "veryfast", "-g", "30", "-pix_fmt", "yuv420p",
    f"{SEGS}/seg_21.mp4"
], check=True)

nf22 = round(193.50 * FPS) - f21_1
dur22 = nf22 / FPS
# Crisp gold Soul Sanctum final card: 0.20s fast fade-in right as "Soul Sanctum" is spoken, holds bright, 0.70s fade-out at end
subprocess.run([
    "ffmpeg", "-y", "-v", "error",
    "-loop", "1", "-framerate", str(FPS), "-t", f"{dur22:.4f}", "-i", "tmp/joan_work/cards/card_22.png",
    "-vf", f"fade=t=in:st=0:d=0.20,fade=t=out:st={max(0, dur22 - 0.70):.3f}:d=0.70,format=yuv420p",
    "-frames:v", str(nf22), "-r", str(FPS),
    "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
    "-crf", "21", "-preset", "veryfast", "-g", "30", "-pix_fmt", "yuv420p",
    f"{SEGS}/seg_22.mp4"
], check=True)
print("Upgraded seg_21.mp4 & seg_22.mp4")

# 4. Update cover poster JPG from frame at t=0.6s of seg_01.mp4
subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-ss", "0.60", "-i", f"{SEGS}/seg_01.mp4",
    "-frames:v", "1", "-q:v", "2", "public/downloads/sant-joan-eucharistic-miracle-poster.jpg"
], check=True)

# 5. Concat all 22 segments + original mastered audio -> public/downloads/sant-joan-eucharistic-miracle-reel.mp4
OUT_MP4 = "public/downloads/sant-joan-eucharistic-miracle-reel.mp4"
subprocess.run([
    "ffmpeg", "-y", "-v", "warning",
    "-f", "concat", "-safe", "0", "-i", "tmp/joan_work/segs_concat.txt",
    "-i", SRC,
    "-map", "0:v", "-map", "1:a",
    "-af", "highpass=f=60,afade=t=in:st=0:d=0.30,afade=t=out:st=192.65:d=0.85,aresample=48000",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
    "-t", "193.50", "-movflags", "+faststart",
    OUT_MP4
], check=True)
print("Rebuilt", OUT_MP4)
