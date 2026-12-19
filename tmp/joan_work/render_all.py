import os, subprocess, json, math

FPS = 30
SRC = "public/assets/aistudio/SANT_JOAN_DE_LES_ABADESSES_8d7c4992.mp4"
WORK = "tmp/joan_work"
CARDS = f"{WORK}/cards"
SEGS = f"{WORK}/segs_v2"
os.makedirs(SEGS, exist_ok=True)

# 1. Pre-render clean cropped/upscaled 940x528 central video (removes CapCut AI watermark + old title + old baked-in subtitles)
VID_CLEAN = f"{WORK}/vid_clean.mp4"
print("Step 1: Cropping & upscaling central 16:9 video cleanly...")
subprocess.run([
    "ffmpeg", "-y", "-v", "warning",
    "-i", SRC,
    "-vf", "fps=30,crop=712:400:4:440,scale=940:528:flags=lanczos,unsharp=3:3:0.35:3:3:0.0,format=yuv420p",
    "-an", "-c:v", "libx264", "-crf", "14", "-preset", "veryfast", "-g", "30",
    VID_CLEAN
], check=True)

# Beat frame timings at 30fps (total 193.50s = 5805 frames)
# Beat 22 starts at 190.65s (frame 5720) -> 2.85s (85 frames) right when "Soul Sanctum." is spoken!
RAW_BEATS = [
    (1,  0.00,  12.50, False),
    (2,  12.50, 23.07, False),
    (3,  23.07, 29.17, False),
    (4,  29.17, 35.17, False),
    (5,  35.17, 45.07, False),
    (6,  45.07, 53.87, False),
    (7,  53.87, 63.00, False),
    (8,  63.00, 73.57, False),
    (9,  73.57, 81.27, False),
    (10, 81.27, 92.20, False),
    (11, 92.20, 100.07, False),
    (12, 100.07, 111.30, False),
    (13, 111.30, 116.87, False),
    (14, 116.87, 130.57, False),
    (15, 130.57, 137.13, False),
    (16, 137.13, 144.17, False),
    (17, 144.17, 155.17, False),
    (18, 155.17, 164.43, False),
    (19, 164.43, 173.00, False),
    (20, 173.00, 180.17, False),
    (21, 180.17, 190.65, False),
    (22, 190.65, 193.50, True),
]

seg_files = []
print("Step 2: Rendering 22 frame-quantized segments...")
for idx, st, en, is_closing in RAW_BEATS:
    f0 = round(st * FPS)
    f1 = round(en * FPS)
    nf = f1 - f0
    dur = nf / FPS
    t0 = f0 / FPS
    out_seg = f"{SEGS}/seg_{idx:02d}.mp4"
    card_png = f"{CARDS}/card_{idx:02d}.png"

    if is_closing:
        # Smooth fade in from dark and gentle fade out at the very end
        vf = f"fade=t=in:st=0:d=0.45,fade=t=out:st={max(0, dur - 0.80):.3f}:d=0.80,format=yuv420p"
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.4f}", "-i", card_png,
            "-vf", vf,
            "-frames:v", str(nf), "-r", str(FPS),
            "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
            "-crf", "21", "-preset", "veryfast", "-g", "30", "-pix_fmt", "yuv420p",
            out_seg
        ], check=True)
    else:
        # Smooth opening fade-in on seg 01, brief gentle 0.25s dip out at end of seg 21 right before closing brand frame
        extra = ""
        if idx == 1:
            extra = ",fade=t=in:st=0:d=0.50"
        elif idx == 21:
            extra = f",fade=t=out:st={max(0, dur - 0.35):.3f}:d=0.35"
        fc = f"[0:v][1:v]overlay=70:508:shortest=1{extra},format=yuv420p[v]"
        subprocess.run([
            "ffmpeg", "-y", "-v", "error",
            "-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.4f}", "-i", card_png,
            "-ss", f"{t0:.4f}", "-t", f"{dur:.4f}", "-i", VID_CLEAN,
            "-filter_complex", fc, "-map", "[v]",
            "-frames:v", str(nf), "-r", str(FPS),
            "-c:v", "libx264", "-profile:v", "high", "-level:v", "4.1",
            "-crf", "21", "-preset", "veryfast", "-g", "30", "-pix_fmt", "yuv420p",
            out_seg
        ], check=True)
    seg_files.append(out_seg)
    print(f"  Rendered seg_{idx:02d}.mp4 ({nf} frames / {dur:.2f}s)")

concat_txt = f"{WORK}/segs_concat.txt"
with open(concat_txt, "w") as f:
    for p in seg_files:
        f.write(f"file '{os.path.abspath(p)}'\n")

OUT_MP4 = "public/downloads/sant-joan-eucharistic-miracle-reel.mp4"
print("Step 3: Stream-copy concatenating video + mastering original audio ->", OUT_MP4)
subprocess.run([
    "ffmpeg", "-y", "-v", "warning",
    "-f", "concat", "-safe", "0", "-i", concat_txt,
    "-i", SRC,
    "-map", "0:v", "-map", "1:a",
    "-af", "highpass=f=60,afade=t=in:st=0:d=0.30,afade=t=out:st=192.65:d=0.85,aresample=48000",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
    "-t", "193.50", "-movflags", "+faststart",
    OUT_MP4
], check=True)
print("ALL DONE!")
