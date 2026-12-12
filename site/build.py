#!/usr/bin/env python3
"""Build index.html (web edition) from spec.html (the A4 source document).

Usage:  python3 build.py
Only the Python standard library is used. Edit spec.html, then rebuild.
"""
import base64
import html
import re
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SPEC = ROOT / "spec.html"
TEMPLATE = ROOT / "template.html"
OUT = ROOT / "index.html"
ASSETS = ROOT / "assets"
TOOL_DIR = ROOT / "tools" / "mygit-voice"
TOOL_ZIP = ROOT / "tools" / "mygit-voice.zip"
EXECUTABLE = {".py", ".sh", ".command"}


def pack_tool():
    """Pack tools/mygit-voice/ into tools/mygit-voice.zip (fixed timestamps, exec bits kept)."""
    if not TOOL_DIR.is_dir():
        return
    files = sorted(p for p in TOOL_DIR.rglob("*") if p.is_file() and "__pycache__" not in p.parts)
    with zipfile.ZipFile(TOOL_ZIP, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in files:
            info = zipfile.ZipInfo(f"mygit-voice/{path.relative_to(TOOL_DIR).as_posix()}", (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            mode = 0o755 if path.suffix in EXECUTABLE else 0o644
            info.external_attr = (0o100000 | mode) << 16
            info.create_system = 3
            zf.writestr(info, path.read_bytes())
    print(f"build: wrote tools/{TOOL_ZIP.name} ({len(files)} files)")


def element(src, marker, tag):
    """Return the full balanced <tag ...>...</tag> element starting at marker."""
    start = src.find(marker)
    if start < 0:
        sys.exit(f"build: marker not found in spec.html: {marker!r}")
    open_re = re.compile(rf"<{tag}\b", re.I)
    close_re = re.compile(rf"</{tag}\s*>", re.I)
    depth, pos = 0, start
    while True:
        o = open_re.search(src, pos)
        c = close_re.search(src, pos)
        if c is None:
            sys.exit(f"build: unbalanced <{tag}> after {marker!r}")
        if o is not None and o.start() < c.start():
            depth += 1
            pos = o.end()
        else:
            depth -= 1
            pos = c.end()
            if depth == 0:
                return src[start:pos]


def inner(el):
    return el[el.find(">") + 1: el.rfind("<")]


def main():
    src = SPEC.read_text(encoding="utf-8")

    title = re.search(r"<title>(.*?)</title>", src, re.S).group(1).strip()

    cover_svg = element(src, '<svg class="cover-branch-svg"', "svg")
    uni_text = inner(element(src, '<div class="uni-text">', "div"))
    cover_title = inner(element(src, '<h1 class="cover-title">', "h1"))
    subtitle = inner(element(src, '<p class="cover-subtitle">', "p")).strip()
    tags = inner(element(src, '<div class="cover-tags">', "div"))
    footer = inner(element(src, '<div class="cover-footer">', "div"))

    logo = re.search(r'<div class="git-logo-wrap">.*?src="data:image/(\w+);base64,([^"]+)"', src, re.S)
    if logo:
        ASSETS.mkdir(exist_ok=True)
        (ASSETS / f"git-logo.{logo.group(1)}").write_bytes(base64.b64decode(logo.group(2)))
        git_logo = f"assets/git-logo.{logo.group(1)}"
    else:
        git_logo = ""

    main_el = element(src, '<main class="doc-body">', "main")
    doc = inner(main_el)
    border = re.search(r'<div class="git-page-border"', doc)
    if border:
        b_el = element(doc, '<div class="git-page-border"', "div")
        doc = doc.replace(b_el, "", 1)
    doc = re.sub(r"<!--.*?-->", "", doc, flags=re.S)

    page = TEMPLATE.read_text(encoding="utf-8")
    fields = {
        "TITLE": title,
        "DESCRIPTION": html.escape(re.sub(r"\s+", " ", subtitle)),
        "COVER_SVG": cover_svg,
        "UNI_TEXT": uni_text,
        "COVER_TITLE": cover_title,
        "COVER_SUBTITLE": subtitle,
        "COVER_TAGS": tags,
        "COVER_FOOTER": footer,
        "GIT_LOGO": git_logo,
        "DOC": doc,
        "BUILD_DATE": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    }
    for key, value in fields.items():
        page = page.replace("{{" + key + "}}", value)
    left = re.findall(r"\{\{[A-Z_]+\}\}", page)
    if left:
        sys.exit(f"build: unfilled placeholders: {left}")
    OUT.write_text(page, encoding="utf-8")
    print(f"build: wrote {OUT.name} ({len(page) // 1024} KB)")
    pack_tool()


if __name__ == "__main__":
    main()
