"""Mirror an RTL stylesheet into an LTR one (standard library only).

Swaps physical left/right in property names and values, mirrors four-value
box shorthands and border-radius, and turns `direction: rtl` into ltr.
In rules that declare `direction: ltr` (code and other left-to-right content),
`text-align: left` is kept and `text-align: right` becomes left.
"""
import re

_SWAP = {"left": "right", "right": "left"}
_BOX = {"margin", "padding", "border-width", "border-style", "border-color", "inset", "scroll-padding", "scroll-margin"}


def _swap_words(text):
    return re.sub(r"\b(left|right)\b", lambda m: _SWAP[m.group(1)], text)


def _split_values(value):
    parts, depth, cur = [], 0, ""
    for ch in value:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch.isspace() and depth == 0:
            if cur:
                parts.append(cur)
                cur = ""
        else:
            cur += ch
    if cur:
        parts.append(cur)
    return parts


def _radius(value):
    imp = ""
    if "!important" in value:
        value, imp = value.replace("!important", "").strip(), " !important"
    halves = value.split("/")
    out = []
    for h in halves:
        v = _split_values(h.strip())
        if len(v) == 2:
            v = [v[1], v[0]]
        elif len(v) == 3:
            v = [v[1], v[0], v[1], v[2]]
        elif len(v) == 4:
            v = [v[1], v[0], v[3], v[2]]
        out.append(" ".join(v))
    return " / ".join(out) + imp


def _box(value):
    imp = ""
    if "!important" in value:
        value, imp = value.replace("!important", "").strip(), " !important"
    v = _split_values(value)
    if len(v) == 4:
        v = [v[0], v[3], v[2], v[1]]
    return " ".join(v) + imp


def _decl(prop, value, keep_align):
    p = prop.strip().lower()
    if p.startswith("--"):
        return prop, value
    new_prop = _swap_words(prop)
    v = value
    if p == "direction":
        v = re.sub(r"\brtl\b", "ltr", v)
    elif p in ("text-align", "float", "clear"):
        # In a rule that declares `direction: ltr`, `left` aligns LTR content and stays;
        # `right` lines it up with the surrounding RTL text, so it becomes `left`.
        v = re.sub(r"\bright\b", "left", v) if keep_align else _swap_words(v)
    elif p in _BOX:
        v = _box(v)
    elif p == "border-radius":
        v = _radius(v)
    elif p in ("background-position", "transform-origin", "background", "object-position", "perspective-origin",
               "transition", "transition-property", "will-change"):
        v = _swap_words(v)
    if "gradient(" in v:
        v = re.sub(r"\bto (left|right)\b", lambda m: "to " + _SWAP[m.group(1)], v)
    return new_prop, v


def _negate_tx(value):
    def neg(m):
        num = m.group(2)
        num = num[1:] if num.startswith("-") else ("-" + num if not re.match(r"0(\D|$)", num) else num)
        return m.group(1) + num
    value = re.sub(r"(translateX\(\s*)(-?[\d.]+[a-z%]*)", neg, value)
    return re.sub(r"(translate\(\s*)(-?[\d.]+[a-z%]*)", neg, value)


def _block(body):
    keep_align = re.search(r"(^|;|\s)(direction\s*:\s*ltr|white-space\s*:\s*pre\b)", body) is not None
    centered = re.search(r"translate(X)?\(\s*-50%", body) is not None
    moved = False
    out = []
    for piece in re.split(r"(;)", body):
        if ":" in piece and piece.strip() and not piece.strip().startswith("/*"):
            m = re.match(r"(\s*)([^:]+?)(\s*:\s*)(.*?)(\s*)$", piece, re.S)
            if m:
                p = m.group(2).strip().lower()
                if p in ("left", "right") and centered and m.group(4).strip() == "50%":
                    out.append(piece)
                    continue
                if p in ("left", "right"):
                    moved = True
                prop, val = _decl(m.group(2), m.group(4), keep_align)
                piece = m.group(1) + prop + m.group(3) + val + m.group(5)
        out.append(piece)
    res = "".join(out)
    if moved and not centered:
        res = re.sub(r"(transform\s*:\s*)([^;]*)", lambda m: m.group(1) + _negate_tx(m.group(2)), res)
    return res


def flip_css(css):
    css = re.sub(r"@top-(left|right)\b", lambda m: "@top-" + _SWAP[m.group(1)] + "__", css)
    css = re.sub(r"@bottom-(left|right)\b", lambda m: "@bottom-" + _SWAP[m.group(1)] + "__", css)
    css = css.replace("__", "")
    out, i, n = [], 0, len(css)
    while i < n:
        if css.startswith("/*", i):
            j = css.find("*/", i) + 2
            out.append(css[i:j])
            i = j
            continue
        ch = css[i]
        if ch == "{":
            j = i + 1
            while j < n and css[j] not in "{}":
                if css.startswith("/*", j):
                    j = css.find("*/", j) + 2
                else:
                    j += 1
            if j < n and css[j] == "}":
                out.append("{" + _block(css[i + 1:j]) + "}")
                i = j + 1
                continue
            body_start = i + 1
            k = body_start
            while k < n and css[k] not in "{}":
                k += 1
            out.append("{")
            i = i + 1
            continue
        out.append(ch)
        i += 1
    return "".join(out)
