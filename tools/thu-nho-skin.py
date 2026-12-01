"""Thu nhỏ ảnh skin gốc về cỡ hiển thị (cạnh dài 256, WebP) vào assets/skin-game/<skin>/.
Không sửa/xoá ảnh gốc. Cắt lề theo kênh alpha (>128, bo vet mo) rồi chừa 2px.
Chạy: python tools/thu-nho-skin.py
"""
import json, os
from PIL import Image

R = r'D:\Puzzle_Game\assets'
OUT = os.path.join(R, 'skin-game')
CANH = 256
NHAN = ['00_chinh', '01_thuong', '02_so', '03_cuoi', '04_bi_nuot', '05_bi_tach',
        '06_chong_mat', '07_thua', '08_thang']
NGUON = {
    'mac-dinh': 'nhan-vat', 'cu-mam': 'nhan-vat-cu-mam', 'banh-chung': 'nhan-vat-banh-chung',
    'noel': 'skin/noel', 'tet': 'skin/tet',
}
VAT = ['lo', 'thoi-gian', 'xoay', 'tach-doi']


def nho(src, dst, canh=CANH, fix=None):
    im = Image.open(src).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v > 128 else 0)
    bb = a.getbbox()
    if bb:
        l, t, r, b = bb
        im = im.crop((max(0, l - 2), max(0, t - 2), min(im.width, r + 2), min(im.height, b + 2)))
    k = canh / max(im.size)
    if k < 1:
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, 'WEBP', quality=84, method=6)
    return im.size, os.path.getsize(dst)


tong = 0
ds = {}
for skin, thu in NGUON.items():
    for n in NHAN:
        s = os.path.join(R, thu, n + '.png')
        if not os.path.exists(s):
            print('THIEU', s); continue
        kt, by = nho(s, os.path.join(OUT, skin, n + '.webp'))
        tong += by; ds[f'{skin}/{n}.webp'] = [kt[0], kt[1], by]
    for g in VAT:
        d = os.path.join(R, thu, g)
        if not os.path.isdir(d):
            continue
        for f in sorted(os.listdir(d)):
            if f.endswith('.png'):
                kt, by = nho(os.path.join(d, f), os.path.join(OUT, skin, g, f[:-4] + '.webp'), 192)
                tong += by; ds[f'{skin}/{g}/{f[:-4]}.webp'] = [kt[0], kt[1], by]
for skin, thu in NGUON.items():   # the.webp 512px: chỉ tải khi bấm Chia sẻ
    kt, by = nho(os.path.join(R, thu, '08_thang.png'), os.path.join(OUT, skin, 'the.webp'), 512)
    tong += by; ds[f'{skin}/the.webp'] = [kt[0], kt[1], by]
json.dump(ds, open(os.path.join(OUT, 'kich-thuoc.json'), 'w'), indent=1)
print(len(ds), 'anh', tong, 'byte')

