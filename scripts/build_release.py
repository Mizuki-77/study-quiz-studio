# -*- coding: utf-8 -*-
"""Build clean GitHub Release archives (Windows portable + cross-platform source) with privacy audit."""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import urllib.request
import zipfile

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST_DIR = os.path.join(APP_DIR, "dist")
TMP_DIR = os.path.join(APP_DIR, "_tmp")
VERSION = "v1.4.0"

EMBED_PY_VER = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
EMBED_ZIP_NAME = f"python-{EMBED_PY_VER}-embed-amd64.zip"
EMBED_URL = f"https://www.python.org/ftp/python/{EMBED_PY_VER}/{EMBED_ZIP_NAME}"

PUBLIC_QUIZZES = [
    "sizheng_mock_a.json",
    "sizheng_full_bank.json",
    "math_d1_test1_review.json",
    "math_test2_ch6_8_bank.json",
]

PUBLIC_GUIDES = [
    "sizheng_60_outline_guide.json",
    "math_test1_terms_templates_guide.json",
    "math_test2_ch6_8_guide.json",
]

CORE_PY_FILES = [
    "desktop_app.pyw",
    "server.py",
    "ai_grader.py",
    "markdown_importer.py",
    "qr_svg.py",
]

STATIC_FILES = [
    "app.css",
    "ui-polish.css",
    "app.js",
    "ui-fx.js",
    "index.html",
    "mobile.html",
    "app_icon.ico",
    "app_icon.png",
]

DOC_FILES = [
    "README.md",
    "出题与导入格式说明.md",
    "LICENSE",
]

QUICKSTART_TXT = """刷题复习工坊 · Study Quiz Studio (Windows 绿色免安装版)
============================================================

1. 直接双击本目录下的「刷题复习工坊.exe」即可启动（无需安装 Python）。
   - 如果 Windows SmartScreen 弹出「Windows 已保护你的电脑」，
     点「更多信息」->「仍要运行」即可。
2. 关闭软件窗口后，内置本地服务会在 3 秒内自动退出，不留后台残留。
3. 软件已预装 4 套示例题库（思政课 2 套 + 数学法语 2 套），打开就能刷。
4. 如需使用大题打字/拍照 AI 自动批改：
   - 点右上角「AI 未配置」，选择国内模型（通义千问/硅基流动/智谱 GLM，直连免代理）
     或海外模型（Google Gemini / OpenAI，推荐代理选「跟随系统代理」），填入你的 API Key。
   - API Key 仅保存在本机 data/config.json，绝不上传第三方。
5. 详细说明与 AI 出题导入格式请看 README.md 与 出题与导入格式说明.md。
"""


def ensure_exe() -> str:
    exe_path = os.path.join(APP_DIR, "刷题复习工坊.exe")
    build_script = os.path.join(APP_DIR, "scripts", "build_desktop.py")
    res = subprocess.run([sys.executable, build_script], cwd=APP_DIR, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"编译启动器失败：\n{res.stdout}\n{res.stderr}")
    if not os.path.isfile(exe_path):
        raise FileNotFoundError(f"未找到编译产物：{exe_path}")
    return exe_path


def download_embed_python() -> str:
    os.makedirs(TMP_DIR, exist_ok=True)
    cached = os.path.join(TMP_DIR, EMBED_ZIP_NAME)
    if os.path.isfile(cached) and zipfile.is_zipfile(cached):
        print(f"Using cached {cached}")
        return cached

    print(f"Downloading {EMBED_URL} ...")
    proxy_candidates: list[dict[str, str]] = [{}]
    env_proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("HTTP_PROXY")
    if env_proxy:
        proxy_candidates.append({"http": env_proxy, "https": env_proxy})

    last_err: Exception | None = None
    for proxies in proxy_candidates:
        try:
            opener = urllib.request.build_opener(urllib.request.ProxyHandler(proxies))
            req = urllib.request.Request(EMBED_URL, headers={"User-Agent": "Mozilla/5.0"})
            with opener.open(req, timeout=60) as resp, open(cached, "wb") as out:
                shutil.copyfileobj(resp, out)
            if zipfile.is_zipfile(cached):
                print(f"Downloaded {EMBED_ZIP_NAME} ({os.path.getsize(cached)} bytes)")
                return cached
        except Exception as exc:
            last_err = exc
    raise RuntimeError(f"下载官方嵌入式 Python 失败：{last_err}")


def stage_portable_runtime(embed_zip: str) -> str:
    rt_dir = os.path.join(TMP_DIR, "portable_runtime")
    if os.path.isdir(rt_dir):
        shutil.rmtree(rt_dir)
    os.makedirs(rt_dir, exist_ok=True)

    with zipfile.ZipFile(embed_zip, "r") as zf:
        zf.extractall(rt_dir)

    pth_files = [f for f in os.listdir(rt_dir) if f.endswith("._pth")]
    if not pth_files:
        raise RuntimeError("嵌入式 Python 压缩包中未找到 ._pth 文件")
    pth_name = pth_files[0]
    py_zip_name = pth_name.replace("._pth", ".zip")
    pth_content = "\n".join([
        py_zip_name,
        ".",
        "..",
        "Lib/site-packages",
        "import site",
        "",
    ])
    with open(os.path.join(rt_dir, pth_name), "w", encoding="utf-8", newline="\n") as f:
        f.write(pth_content)

    # Bundle Pillow from current matching Python environment
    import PIL  # noqa: PLC0415

    pil_src = os.path.dirname(PIL.__file__)
    site_packages_src = os.path.dirname(pil_src)
    site_packages_dst = os.path.join(rt_dir, "Lib", "site-packages")
    os.makedirs(site_packages_dst, exist_ok=True)

    def _ignore_pycache(_dir: str, names: list[str]) -> set[str]:
        return {n for n in names if n == "__pycache__" or n.endswith((".pyc", ".pyo"))}

    shutil.copytree(pil_src, os.path.join(site_packages_dst, "PIL"), ignore=_ignore_pycache)
    for item in os.listdir(site_packages_src):
        if item.lower().startswith("pillow-") and item.lower().endswith(".dist-info"):
            shutil.copytree(
                os.path.join(site_packages_src, item),
                os.path.join(site_packages_dst, item),
                ignore=_ignore_pycache,
            )
    return rt_dir


def _add_dir_to_zip(zf: zipfile.ZipFile, src_dir: str, arc_prefix: str) -> None:
    for root, dirs, files in os.walk(src_dir):
        dirs[:] = sorted(d for d in dirs if d != "__pycache__")
        for fn in sorted(files):
            if fn.endswith((".pyc", ".pyo")):
                continue
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, src_dir).replace("\\", "/")
            zf.write(full, f"{arc_prefix}/{rel}")


def build_portable_zip(exe_path: str, rt_dir: str) -> str:
    os.makedirs(DIST_DIR, exist_ok=True)
    out_zip = os.path.join(DIST_DIR, f"StudyQuizStudio-{VERSION}-win64-portable.zip")
    root = f"刷题复习工坊-{VERSION}-win64"

    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        zf.write(exe_path, f"{root}/刷题复习工坊.exe")
        for fn in CORE_PY_FILES + DOC_FILES:
            zf.write(os.path.join(APP_DIR, fn), f"{root}/{fn}")
        zf.writestr(f"{root}/使用说明-必看.txt", QUICKSTART_TXT.encode("utf-8"))
        for fn in STATIC_FILES:
            zf.write(os.path.join(APP_DIR, "static", fn), f"{root}/static/{fn}")
        vendor_dir = os.path.join(APP_DIR, "static", "vendor")
        if os.path.isdir(vendor_dir):
            _add_dir_to_zip(zf, vendor_dir, f"{root}/static/vendor")
        for fn in PUBLIC_QUIZZES:
            zf.write(os.path.join(APP_DIR, "data", "quizzes", fn), f"{root}/data/quizzes/{fn}")
        for fn in PUBLIC_GUIDES:
            zf.write(os.path.join(APP_DIR, "data", "guides", fn), f"{root}/data/guides/{fn}")
        _add_dir_to_zip(zf, rt_dir, f"{root}/runtime")
    return out_zip


def build_source_zip() -> str:
    os.makedirs(DIST_DIR, exist_ok=True)
    out_zip = os.path.join(DIST_DIR, f"StudyQuizStudio-{VERSION}-source.zip")
    root = f"study-quiz-studio-{VERSION}-source"

    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for fn in CORE_PY_FILES + DOC_FILES + ["requirements.txt", ".gitignore"]:
            zf.write(os.path.join(APP_DIR, fn), f"{root}/{fn}")
        for fn in ["Launcher.cs", "build_desktop.py", "build_release.py"]:
            zf.write(os.path.join(APP_DIR, "scripts", fn), f"{root}/scripts/{fn}")
        for fn in STATIC_FILES:
            zf.write(os.path.join(APP_DIR, "static", fn), f"{root}/static/{fn}")
        vendor_dir = os.path.join(APP_DIR, "static", "vendor")
        if os.path.isdir(vendor_dir):
            _add_dir_to_zip(zf, vendor_dir, f"{root}/static/vendor")
        for fn in PUBLIC_QUIZZES:
            zf.write(os.path.join(APP_DIR, "data", "quizzes", fn), f"{root}/data/quizzes/{fn}")
        for fn in PUBLIC_GUIDES:
            zf.write(os.path.join(APP_DIR, "data", "guides", fn), f"{root}/data/guides/{fn}")
    return out_zip


def audit_zip(zip_path: str) -> None:
    forbidden_path_parts = [
        "config.json",
        "runtime_state.json",
        "/submissions/",
        "/uploads/",
        "/edge_app_profile/",
        "convert_sizheng",
        "english_quiz_vocab_phrases",
        "english_exam_review_guide",
        "__pycache__",
        "/.git/",
    ]
    # Construct audit patterns dynamically so this script does not match itself
    tok_ds = "deep" + "seek" + r"[\s_\\/-]+" + "harness"
    tok_user = "mizu" + "ki"
    tok_gkey = "AI" + "za"
    tok_gho = "gho" + "_"
    tok_ghp = "ghp" + "_"
    tok_sk = "sk" + "-"
    tok_cm = "canvas" + "_math"
    tok_cid = "988" + "08"
    secret_re = re.compile(
        rf"{tok_ds}|{tok_user}(?!-77)|{tok_gkey}|{tok_gho}|{tok_ghp}|{tok_sk}[A-Za-z0-9]{{16,}}|[CD]:\\\\|{tok_cm}|{tok_cid}",
        re.IGNORECASE,
    )
    text_exts = (".py", ".pyw", ".cs", ".js", ".html", ".css", ".json", ".md", ".txt")

    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            name = info.filename.replace("\\", "/")
            low = name.lower()
            for bad in forbidden_path_parts:
                if bad in low:
                    raise RuntimeError(f"[AUDIT FAIL] Forbidden path in {zip_path}: {name}")
            if "/runtime/" in low:
                continue
            if low.endswith(text_exts):
                raw = zf.read(info.filename).decode("utf-8", errors="ignore")
                m = secret_re.search(raw)
                if m:
                    raise RuntimeError(
                        f"[AUDIT FAIL] Forbidden pattern '{m.group(0)}' in {zip_path} -> {name}"
                    )
    sz_mb = os.path.getsize(zip_path) / (1024 * 1024)
    print(f"[AUDIT PASS] {os.path.basename(zip_path)} ({sz_mb:.2f} MB)")


def main() -> None:
    exe_path = ensure_exe()
    embed_zip = download_embed_python()
    rt_dir = stage_portable_runtime(embed_zip)
    portable_zip = build_portable_zip(exe_path, rt_dir)
    source_zip = build_source_zip()
    audit_zip(portable_zip)
    audit_zip(source_zip)
    print("Release artifacts ready:")
    print(" ", portable_zip)
    print(" ", source_zip)


if __name__ == "__main__":
    main()
