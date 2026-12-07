"""Sinh bang nhan vat 'Non' bang flow gen.py (Neon gateway, gemini-nano-banana-2-1 mien phi).
Chay: python sinh_anh.py   (can env NEON_AI_GATEWAY_TOKEN; khong luu key o day)
Anh tho: raw/<ten>.png ; anh da cat nen: <ten>.png"""
import sys
from pathlib import Path
sys.path.insert(0, r"D:\RougeLike 2027")
sys.path.insert(0, r"D:\RougeLike 2027\tools")
import gen  # noqa: E402

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"; RAW.mkdir(exist_ok=True)

STYLE = ("Cute 2D game mascot, clean thick dark-brown outline, flat bright colours with soft cel shading, "
         "simple readable shapes, chibi proportions, sticker-like")
CHAR = ("'Non', a small round-bodied Vietnamese conical palm-leaf hat character (non la). The whole body IS a tall cone hat, "
        "pale straw yellow with fine thin leaf-weave lines and a red cloth chin strap, with two tiny stubby feet at the bottom. "
        "The face sits on the lower front of the cone: two small black oval eyes with white highlights, tiny mouth, two soft pink cheeks. "
        "No arms. Instantly recognisable cone silhouette")
EXPR = {
    "00_chinh": "calm neutral standing pose, half-closed relaxed eyes, a tiny gentle smile, front view, MAIN REFERENCE POSE",
    "01_thuong": "neutral calm expression, eyes open, mouth a small flat line, as if waiting for a bus",
    "02_so": "scared: eyes wide with tiny pupils, mouth open wavy, small sweat drops, cone slightly shaking",
    "03_cuoi": "laughing happily: eyes closed in happy arcs, big open smile, cheeks pink",
    "04_bi_nuot": "being swallowed by a hole in the ground: only the top half of the cone sticks out of a dark round hole, eyes calm but surprised, hole edge of brown soil",
    "05_bi_tach": "split in two: the cone is cut cleanly down the middle into two separate halves slightly apart, each half with one eye and half a mouth, looking confused",
    "06_chong_mat": "dizzy: eyes as spirals, mouth wobbly, tilted cone, little stars circling above",
    "07_thua": "defeated: lying on its side flat, X-shaped eyes closed, tongue out slightly, small tear, chin strap loose",
    "08_thang": "victory: jumping with joy, eyes sparkling, big smile, small gold stars around, tiny feet in the air",
}

def main():
    ref = None
    for key, desc in EXPR.items():
        p = RAW / f"{key}.png"
        refs = [ref] if ref is not None else []
        same = " Keep EXACTLY the same character as the attached image (same face, colours, hat weave, strap, proportions, art style)." if refs else ""
        prompt = (f"{STYLE}. {CHAR}. Expression/pose: {desc}.{same} One single character, whole body visible, centered. "
                  f"{gen.NO_TEXT} {gen.BG}")
        img = gen.cached(p, lambda: gen.gen_image(prompt, refs), gen.bg_ok)
        if ref is None:
            ref = img
        gen.key_out(img)[0].save(HERE / f"{key}.png")
        print("ok", key)

main()
