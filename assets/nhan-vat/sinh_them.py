"""Sinh Cu Mam, Banh Chung Vuong va sinh lai 04/05 cua Non. Cung flow gen.py (gemini-nano-banana-2-1).
Chay: python sinh_them.py [cumam|banhchung|non]   (key lay tu env, khong luu o day)"""
import sys, shutil
from pathlib import Path
from PIL import Image, ImageDraw
sys.path.insert(0, r"D:\RougeLike 2027")
sys.path.insert(0, r"D:\RougeLike 2027\tools")
import gen  # noqa: E402

ROOT = Path(r"D:\Puzzle_Game\assets")
STYLE = ("Cute 2D game mascot, clean thick dark-brown outline, flat warm bright colours with soft cel shading, "
         "simple readable shapes, chibi proportions, kawaii sticker-like")

CUMAM = ("'Cu Mam', a small round-bellied Vietnamese fish-sauce bottle character. Round glass bottle body filled with amber-brown "
         "fish sauce, a pointed cone cap on top in red, a small plain cream label on the belly with no writing, two tiny stubby feet. "
         "Face on the belly: two thick angry eyebrows, round black eyes with white highlights, a wide mouth, pink cheeks. "
         "Grumpy, short-tempered, loud. No arms")
BANH = ("'Banh Chung Vuong', a small square Vietnamese banh chung (sticky rice cake) character. A cube-like square block wrapped in green "
        "dong leaves, tied with a cross of bamboo-strip string (a plus sign) across the front, two tiny stubby feet. "
        "Face on the front: two round naive black eyes with white highlights, small stubborn pout, pink cheeks. "
        "Innocent, naive and stubborn. No arms")
NON = ("'Non', a small round-bodied Vietnamese conical palm-leaf hat character (non la). The whole body IS a tall cone hat, "
       "pale straw yellow with fine thin leaf-weave lines and a red cloth chin strap, with two tiny stubby feet at the bottom. "
       "The face sits on the lower front of the cone: two small black oval eyes with white highlights, tiny mouth, two soft pink cheeks. "
       "No arms. Instantly recognisable cone silhouette")

def expr(thing, parts, lose, sound):
    return {
        "00_chinh": f"{sound} standing pose, front view, MAIN REFERENCE POSE",
        "01_thuong": "neutral expression, eyes open, mouth a small line, waiting",
        "02_so": "scared: eyes wide with tiny pupils, mouth open wavy, sweat drops, body shaking",
        "03_cuoi": "laughing happily: eyes closed in happy arcs, big open smile",
        "04_bi_nuot": f"being swallowed by a hole: the {thing} is sinking deep, only the upper third still above a dark round hole with brown soil rim and crumbs falling in, "
                      "face in total PANIC: eyes huge and wide, mouth screaming wide open, sweat drops, motion lines going down",
        "05_bi_tach": f"split in two: the {thing} is cut in two halves that are FAR APART with a LARGE clear empty gap between them (gap about as wide as one half), "
                      f"left half and right half drawn separately with {parts}, each half has one eye, looking confused. The gap shows only the background",
        "06_chong_mat": "dizzy: eyes as spirals, mouth wobbly, tilted body, little stars circling above",
        "07_thua": lose,
        "08_thang": "victory: jumping with joy, eyes sparkling, big smile, small gold stars around, feet in the air",
    }

SETS = {
    "cumam": (ROOT / "nhan-vat-cu-mam", CUMAM, expr("bottle", "its own cut-open glass wall and fish sauce inside", 
              "defeated: lying on its side, X eyes, the cap off and amber fish sauce spilling out in a puddle (lost = sauce spilled), small tear", "grumpy, scowling, mouth shouting")),
    "banhchung": (ROOT / "nhan-vat-banh-chung", BANH, expr("square cake", "green leaf wrap and white rice inside, the cross string cut so each half has loose strip ends", 
              "defeated: the cross string has come undone and untied, loose strips lying around, leaves splayed open, X eyes, lying flat, small tear", "naive, stubborn, small pout")),
    "non": (ROOT / "nhan-vat", NON, {
        "04_bi_nuot": "being swallowed by a hole: the cone is sinking deep into a dark round hole with brown soil rim, only the top two thirds of the cone above the hole, crumbs falling, "
                      "face in total PANIC: eyes huge and wide, mouth screaming wide open, sweat drops, motion lines going down",
        "05_bi_tach": "split in two: the cone hat is cut down the middle into two halves FAR APART with a LARGE clear empty gap between them (gap about as wide as one half), "
                      "each half drawn separately with one eye, half a mouth, half the red strap, confused. The gap shows only the background",
    }),
}

def magenta_pct(path):
    im = Image.open(path).convert("RGBA"); px = im.load(); w, h = im.size
    tot = bad = 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0:
                tot += 1
                if r > 170 and b > 170 and g < 110: bad += 1
    return 100.0 * bad / max(tot, 1)

def main(which):
    out, char, ex = SETS[which]
    out.mkdir(parents=True, exist_ok=True); raw = out / "raw"; raw.mkdir(exist_ok=True)
    ref = None
    if which == "non":
        for k in ex:
            for p in (out / f"{k}.png", raw / f"{k}.png"):
                if p.exists():
                    shutil.copy(p, p.with_name(p.stem + "_cu.png")) if not p.with_name(p.stem + "_cu.png").exists() else None
                    if p.parent == raw: p.unlink()
        ref = gen.cached(raw / "00_chinh.png", lambda: None, gen.bg_ok) if (raw / "00_chinh.png").exists() else None
    for key, desc in ex.items():
        p = raw / f"{key}.png"
        refs = [ref] if ref is not None else []
        same = " Keep EXACTLY the same character as the attached image (same face, colours, proportions, art style)." if refs else ""
        prompt = f"{STYLE}. {char}. Expression/pose: {desc}.{same} One single character, whole body visible, centered. {gen.NO_TEXT} {gen.BG}"
        img = gen.cached(p, lambda: gen.gen_image(prompt, refs), gen.bg_ok)
        if ref is None: ref = img
        gen.key_out(img)[0].save(out / f"{key}.png")
        print("ok", which, key, "magenta%", round(magenta_pct(out / f"{key}.png"), 2), flush=True)
    if which != "non":
        sheet(out, which)

def sheet(out, name):
    keys = sorted(p.stem for p in out.glob("0?_*.png") if not p.stem.endswith("_cu"))
    ims = [Image.open(out / f"{k}.png").convert("RGBA") for k in keys]
    bb = [i.getbbox() for i in ims]
    ims = [i.crop(b) if b else i for i, b in zip(ims, bb)]
    cell = 300
    s = Image.new("RGBA", (cell * 3, cell * 3), (150, 150, 150, 255))
    for n, i in enumerate(ims):
        i.thumbnail((cell - 20, cell - 20))
        s.alpha_composite(i, ((n % 3) * cell + (cell - i.width) // 2, (n // 3) * cell + (cell - i.height) // 2))
    s.save(out / "bang_tong_hop.png")

if __name__ == "__main__":
    main(sys.argv[1])
