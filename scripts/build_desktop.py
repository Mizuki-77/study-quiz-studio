# -*- coding: utf-8 -*-
"""Generate custom multi-size app_icon.ico and compile native Windows 刷题复习工坊.exe."""

from __future__ import annotations

import glob
import os
import subprocess
import sys

from PIL import Image, ImageDraw

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATIC_DIR = os.path.join(APP_DIR, "static")
SCRIPTS_DIR = os.path.join(APP_DIR, "scripts")
ICO_PATH = os.path.join(STATIC_DIR, "app_icon.ico")
PNG_PATH = os.path.join(STATIC_DIR, "app_icon.png")
CS_PATH = os.path.join(SCRIPTS_DIR, "Launcher.cs")
EXE_PATH = os.path.join(APP_DIR, "刷题复习工坊.exe")


def build_icon() -> None:
    os.makedirs(STATIC_DIR, exist_ok=True)
    # 512x512 supersampled canvas
    size = 512
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Rounded cobalt tile background
    draw.rounded_rectangle([24, 24, 488, 488], radius=112, fill=(37, 99, 235, 255))
    # Subtle top highlight band
    draw.rounded_rectangle([38, 38, 474, 240], radius=96, fill=(59, 130, 246, 70))

    # Clean white study card / notebook sheet
    draw.rounded_rectangle([110, 96, 372, 412], radius=34, fill=(255, 255, 255, 255))

    # Crisp question lines on sheet
    draw.rounded_rectangle([152, 152, 326, 178], radius=13, fill=(30, 64, 175, 220))
    draw.rounded_rectangle([152, 212, 304, 234], radius=11, fill=(148, 163, 184, 220))
    draw.rounded_rectangle([152, 264, 280, 286], radius=11, fill=(148, 163, 184, 220))
    draw.rounded_rectangle([152, 316, 250, 338], radius=11, fill=(148, 163, 184, 220))

    # Emerald checkmark badge at bottom-right
    cx, cy, r = 362, 366, 86
    draw.ellipse([cx - r - 10, cy - r - 10, cx + r + 10, cy + r + 10], fill=(37, 99, 235, 255))
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(22, 163, 74, 255))

    # White checkmark inside badge
    pts = [(cx - 38, cy + 2), (cx - 10, cy + 32), (cx + 42, cy - 28)]
    draw.line(pts, fill=(255, 255, 255, 255), width=22, joint="curve")
    for px, py in pts:
        draw.ellipse([px - 11, py - 11, px + 11, py + 11], fill=(255, 255, 255, 255))

    # Save 256x256 PNG and multi-resolution ICO
    png_img = img.resize((256, 256), Image.Resampling.LANCZOS)
    png_img.save(PNG_PATH, format="PNG")
    img.save(
        ICO_PATH,
        format="ICO",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    print(f"Generated icon: {ICO_PATH}")


def compile_exe() -> None:
    csc_candidates = sorted(
        glob.glob(r"C:\Windows\Microsoft.NET\Framework64\v4*\csc.exe"),
        reverse=True,
    )
    if not csc_candidates:
        raise RuntimeError("未找到 .NET Framework csc.exe 编译器")
    csc = csc_candidates[0]
    cmd = [
        csc,
        "/nologo",
        "/target:winexe",
        "/optimize+",
        "/reference:System.Windows.Forms.dll",
        f"/win32icon:{ICO_PATH}",
        f"/out:{EXE_PATH}",
        CS_PATH,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"编译失败：\n{res.stdout}\n{res.stderr}")
    sz = os.path.getsize(EXE_PATH)
    print(f"Compiled desktop launcher: {EXE_PATH} ({sz} bytes)")


def main() -> None:
    build_icon()
    compile_exe()


if __name__ == "__main__":
    main()
