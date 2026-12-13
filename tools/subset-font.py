"""Rebuild the local Islands UI font from the shipped Fusion Pixel original.

Run with Python 3.10+ after editing UI copy. No site scripts are executed.
    python -m pip install fonttools==4.69.1 brotli==1.2.1
    python tools/subset-font.py --check
    python tools/subset-font.py

Both versions use the original license and notices under assets/fonts/fusion/.
"""

import argparse
import re
from html import unescape
from io import BytesIO
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "assets" / "fonts"
SOURCE = FONTS / "fusion-pixel.woff2"
TARGET = FONTS / "islands-ui.woff2"


def ui_characters() -> set[int]:
    # Only published source trees. Include CSS-generated text, HTML entities,
    # printable ASCII and common punctuation for future menu labels.
    wanted = set(range(0x20, 0x7F))
    wanted.update(map(ord, "\u00a0\u3000。，、；：？！《》〈〉「」『』（）【】“”‘’·…—–｜～￥"))
    # Intl.DateTimeFormat generates these characters at runtime in the mailbox.
    wanted.update(map(ord, "年月日星期周一二三四五六天"))
    for ext in (".html", ".css", ".js"):
        paths = [*ROOT.glob("*" + ext), *(ROOT / "game").rglob("*" + ext)]
        for path in paths:
            text = path.read_text(encoding="utf-8-sig")
            wanted.update(ord(c) for c in unescape(text) if c.isprintable())
            if ext == ".js":
                for fixed, braced in re.findall(r"\\u(?:([\da-fA-F]{4})|\{([\da-fA-F]{1,6})\})", text):
                    wanted.add(int(fixed or braced, 16))
    return wanted


def rename(font: TTFont) -> None:
    # Keep the original author, copyright, license, URLs and version records.
    names = font["name"]
    replacements = {
        1: "Islands UI",
        3: "IslandsUI-Regular;" + names.getDebugName(5),
        4: "Islands UI Regular",
        6: "IslandsUI-Regular",
        10: "Pixel font subset for the Islands UI, derived from Fusion Pixel.",
        16: "Islands UI",
    }
    for record in names.names:
        if record.nameID in replacements:
            record.string = replacements[record.nameID].encode(record.getEncoding())


def main() -> None:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--check", action="store_true", help="Report missing UI characters without writing any files")
    args = cli.parse_args()

    # Keep the source timestamp so regeneration with the same inputs is stable.
    original = TTFont(SOURCE, recalcTimestamp=False)
    available = set(original.getBestCmap())
    wanted = ui_characters()
    keep = available & wanted
    if args.check:
        # Read just the mapping. Checking coverage does not need to decode all
        # outlines in the full font, which takes much longer than the check.
        current = TTFont(TARGET).getBestCmap()
        absent = sorted(keep.difference(current))
        if absent:
            codes = " ".join(f"U+{c:04X}" for c in absent)
            raise SystemExit(f"{TARGET.name} needs rebuilding. Missing: {codes}. Run python tools/subset-font.py")
        print(f"{TARGET.name} covers all {len(keep):,} UI characters available in the source font.")
        return

    options = subset.Options()
    options.name_legacy = True
    options.name_languages = ["*"]
    options.layout_features = ["*"]
    cutter = subset.Subsetter(options=options)
    cutter.populate(unicodes=sorted(keep))
    cutter.subset(original)
    rename(original)

    output = BytesIO()
    original.flavor = "woff2"
    original.save(output)
    output.seek(0)
    result = TTFont(output)
    if not keep.issubset(result.getBestCmap()):
        raise ValueError("Rebuilt font lost required characters")
    TARGET.write_bytes(output.getvalue())
    print(f"{TARGET.name}: {len(keep):,} characters, {TARGET.stat().st_size:,} bytes")
    missing = sorted(set(wanted) - available)
    if missing:
        print("System fallback (absent from original):", " ".join(f"U+{c:04X}" for c in missing))


if __name__ == "__main__":
    main()
