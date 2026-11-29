"""Folha de contato dos stills (grade 4 colunas) usando ffmpeg. Uso: python scripts/sheet.py out/sheet.png"""
import subprocess, sys, glob
import imageio_ffmpeg

ff = imageio_ffmpeg.get_ffmpeg_exe()
out = sys.argv[1] if len(sys.argv) > 1 else "out/sheet.png"
src = sys.argv[2] if len(sys.argv) > 2 else "out/stills"
files = sorted(glob.glob(f"{src}/*.png"))
cols = int(__import__("os").environ.get("COLS", 4))
rows = (len(files) + cols - 1) // cols
inputs = []
for f in files:
    inputs += ["-i", f]
parts, layout = [], []
for i, f in enumerate(files):
    name = f.split("/")[-1]
    parts.append(f"[{i}:v]scale=340:604,drawtext=text='{name}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.65:boxborderw=6[v{i}]")
for j in range(len(files), cols * rows):
    parts.append(f"color=c=0x101010:s=340x604:d=1[v{j}]")
for r in range(rows):
    for c in range(cols):
        layout.append(f"[v{r*cols+c}]")
    parts.append("".join(layout) + f"hstack=inputs={cols}[row{r}]")
    layout = []
parts.append("".join(f"[row{r}]" for r in range(rows)) + f"vstack=inputs={rows}[out]")
cmd = [ff, "-y", "-v", "error", "-frames:v", "1"] + inputs + ["-filter_complex", ";".join(parts), "-map", "[out]", out]
print(subprocess.run(cmd, capture_output=True, text=True).returncode, out, len(files), "stills")
