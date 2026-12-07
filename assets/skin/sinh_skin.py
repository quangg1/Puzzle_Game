"""Sinh skin mua cho 'Non' (noel, tet). Chay: python sinh_skin.py [noel|tet]  (can env NEON_AI_GATEWAY_TOKEN)
Anh tho: <bo>/raw/*.png ; anh cat nen: <bo>/... ; the chia se + bang tong hop bang PIL."""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, r"D:\RougeLike 2027")
sys.path.insert(0, r"D:\RougeLike 2027\tools")
import gen  # noqa: E402

ROOT = Path(r"D:\Puzzle_Game\assets\skin")
REF = Path(r"D:\Puzzle_Game\assets\nhan-vat\01_thuong.png")

STYLE = ("Cute 2D game mascot, clean thick dark-brown outline, flat bright colours with soft cel shading, "
         "simple readable shapes, chibi proportions, sticker-like")
CHAR = ("'Non', a small Vietnamese conical palm-leaf hat character: the whole body IS a tall cone hat, pale straw yellow "
        "with thin leaf-weave lines, with two tiny stubby feet, two small black oval eyes with white highlights, tiny mouth, "
        "two soft pink cheeks, no arms")

EXPR = {
    "00_chinh": "calm neutral standing pose, relaxed eyes, a tiny gentle smile, front view",
    "01_thuong": "neutral calm expression, eyes open, mouth a small flat line, as if waiting for a bus",
    "02_so": "scared: eyes wide with tiny pupils, mouth open wavy, small sweat drops",
    "03_cuoi": "laughing happily: eyes closed in happy arcs, big open smile",
    "04_bi_nuot": "sinking into a dark round hole in the ground: only the top third of the cone still sticks out, "
                  "eyes wide and panicked, mouth open, small sweat drops, hole edge of brown soil",
    "05_bi_tach": "split in two: the cone is cut cleanly down the middle into TWO SEPARATE HALVES placed far apart with a clear "
                  "empty gap between them (gap about as wide as one half), each half with one eye and half a mouth, looking confused",
    "06_chong_mat": "dizzy: eyes as spirals, wobbly mouth, tilted cone, little stars circling above",
    "07_thua": "defeated: lying on its side flat, X-shaped closed eyes, small tear",
    "08_thang": "victory: jumping with joy, eyes sparkling, big smile, tiny feet in the air",
}

SETS = {
    "noel": {
        "costume": ("wearing a small red Santa hat with a white fur trim and white pompom on top of the cone tip, "
                    "and the chin strap is a red-and-white striped candy-cane ribbon; a few small white snowflakes nearby; "
                    "palette red, pine green and snow white"),
        "objs": {
            "lo": [("hop_qua", "a round-cornered Christmas gift box, red with a white ribbon and bow"),
                   ("cay_thong", "a small chubby green Christmas pine tree with tiny colourful baubles and a gold star"),
                   ("nguoi_tuyet", "a small snowman with a carrot nose and red scarf")],
            "thoi-gian": [("khung_tuyet", "a rectangular film-frame / photo frame decorated with snow, holly leaves and red berries, empty inside"),
                          ("cuon_phim_noel", "a short strip of film with three empty frames, edges decorated with candy canes and pine branches")],
            "xoay": [("ruong_qua", "a wooden crate painted red with white stripes and a green ribbon, like a Christmas present crate"),
                     ("thung_tuyet", "a wooden crate topped with snow and a small holly sprig")],
            "tach-doi": [("day_den", "a glowing string of colourful Christmas fairy lights bulb shaped like a bolt of light, yellow-white glow, no background glow"),
                         ("phao_hoa_noel", "a small firework burst in red, green and gold stars")],
        },
        "ten": "Nón Noel", "cau": "Tuyết rơi, Nón vẫn bình thản!",
        "grad": ((150, 20, 30), (20, 90, 60)),
    },
    "tet": {
        "costume": ("wearing a tiny Vietnamese khan dong turban in red-gold on the cone tip OR a small yellow mai blossom (hoa mai, five round yellow petals) "
                    "tucked at the cone tip, and the chin strap is red with a small gold tassel; a small red envelope (li xi) nearby; "
                    "authentic Vietnamese Tet feel, NOT Chinese; palette red, gold yellow and peach pink"),
        "objs": {
            "lo": [("banh_chung", "a square Vietnamese banh chung rice cake wrapped in green dong leaves tied with bamboo strips"),
                   ("chau_mai", "a small pot of yellow mai blossom branch with five-petal flowers"),
                   ("hop_mut", "a round red lacquer tray of Tet candied fruit (mut Tet)")],
            "thoi-gian": [("khung_dao", "a rectangular film-frame / photo frame decorated with pink peach blossoms (hoa dao) and a small red lantern, empty inside"),
                          ("cuon_phim_tet", "a short strip of film with three empty frames, edges decorated with peach blossom petals and gold coins")],
            "xoay": [("hom_li_xi", "a wooden crate painted red with gold trim and a yellow mai flower, Tet gift crate"),
                     ("thung_banh_mut", "a wooden crate with a red cloth, holding a bunch of peach blossom")],
            "tach-doi": [("phao_hoa", "a red-gold firework burst shaped like a lightning bolt / sparkling streak, no background glow"),
                         ("phao_dien", "a string of red firecracker-like glowing paper lanterns shaped like a zigzag bolt of light")],
        },
        "ten": "Nón Tết", "cau": "Lì xì đâu, Nón chờ nè!",
        "grad": ((200, 30, 40), (240, 150, 160)),
    },
}


def magenta_pct(rgba):
    a = np.asarray(rgba.convert("RGBA")).astype(int)
    m = a[..., 3] > 20
    mag = (a[..., 0] > 180) & (a[..., 2] > 180) & (a[..., 1] < 110) & m
    return 100.0 * mag.sum() / max(1, m.sum())


def crop(img, pad=12):
    bb = img.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    if not bb:
        return img
    l, t, r, b = bb
    return img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))


def make(rawpath, outpath, prompt, refs, report):
    img = gen.cached(rawpath, lambda: gen.gen_image(prompt, refs), gen.bg_ok)
    rgba = crop(gen.key_out(img)[0])
    outpath.parent.mkdir(parents=True, exist_ok=True)
    rgba.save(outpath)
    report[str(outpath)] = magenta_pct(rgba)
    print("ok", outpath.name, f"{report[str(outpath)]:.2f}%", flush=True)


def font(size):
    for f in (r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"):
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def card(name, s, report):
    d = ROOT / name
    c1, c2 = s["grad"]
    W = 1080
    g = np.zeros((W, W, 3), np.uint8)
    for i in range(3):
        g[..., i] = np.linspace(c1[i], c2[i], W)[:, None]
    im = Image.fromarray(g).convert("RGBA")
    ch = Image.open(d / "08_thang.png").convert("RGBA")
    h = 700
    ch = ch.resize((int(ch.width * h / ch.height), h), Image.LANCZOS)
    if ch.width > 900:
        ch = ch.resize((900, int(ch.height * 900 / ch.width)), Image.LANCZOS)
    im.alpha_composite(ch, ((W - ch.width) // 2, 130))
    dr = ImageDraw.Draw(im)
    for txt, y, sz in ((s["ten"], 30, 90), (s["cau"], 880, 60)):
        f = font(sz)
        w = dr.textlength(txt, font=f)
        x = (W - w) / 2
        dr.text((x + 3, y + 3), txt, font=f, fill=(60, 20, 10, 255))
        dr.text((x, y), txt, font=f, fill=(255, 250, 235, 255))
    f = font(34)
    t = "Bản Cơ Chế · skin mùa"
    dr.text(((W - dr.textlength(t, font=f)) / 2, 1000), t, font=f, fill=(255, 240, 220, 255))
    im.convert("RGB").save(d / "the_chia_se.png")


def sheet(name, s):
    d = ROOT / name
    files = [d / (k + ".png") for k in EXPR]
    for sub, lst in s["objs"].items():
        files += [d / sub / (n + ".png") for n, _ in lst]
    cell, cols = 220, 6
    rows = (len(files) + cols - 1) // cols
    im = Image.new("RGB", (cols * cell, rows * cell), (150, 150, 150))
    for i, f in enumerate(files):
        x = Image.open(f).convert("RGBA")
        x.thumbnail((cell - 10, cell - 10))
        im.paste(x, ((i % cols) * cell + (cell - x.width) // 2, (i // cols) * cell + (cell - x.height) // 2), x)
    im.save(d / "bang_tong_hop.png")


def run(name):
    s = SETS[name]
    d = ROOT / name
    ref = Image.open(REF).convert("RGBA")
    bg = Image.new("RGBA", ref.size, (255, 0, 255, 255)); bg.alpha_composite(ref)
    refs = [bg.convert("RGB")]
    report = {}
    jobs = []
    for k, desc in EXPR.items():
        p = (f"{STYLE}. {CHAR}. Costume: {s['costume']}. Expression/pose: {desc}. Keep EXACTLY the same face, colours, hat weave, "
             f"proportions and art style as the attached image, only add the costume. One single character, whole body visible, centered. "
             f"{gen.NO_TEXT} {gen.BG}")
        jobs.append((d / "raw" / f"{k}.png", d / f"{k}.png", p, refs))
    for sub, lst in s["objs"].items():
        for n, desc in lst:
            p = (f"{STYLE}. A single game sprite of {desc}. Same flat cartoon style, thick dark-brown outline as the attached mascot, "
                 f"no character in the picture, centered, whole object visible. {gen.NO_TEXT} {gen.BG}")
            jobs.append((d / "raw" / f"{sub}_{n}.png", d / sub / f"{n}.png", p, refs))
    with ThreadPoolExecutor(4) as ex:
        futs = [ex.submit(make, a, b, c, e, report) for a, b, c, e in jobs]
        for f in futs:
            try:
                f.result()
            except Exception as e:  # keep going, report at end
                print("FAIL", e, flush=True)
    card(name, s, report)
    sheet(name, s)
    mx = max(report.values()) if report else -1
    print(name, "files", len(report), "max magenta %", mx)


if __name__ == "__main__":
    for n in (sys.argv[1:] or SETS):
        run(n)
