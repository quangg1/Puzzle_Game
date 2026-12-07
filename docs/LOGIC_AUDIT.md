# LOGIC_AUDIT â€” kiá»ƒm chá»©ng lá»— há»•ng logic 4 game, lÆ°u tiáº¿n Ä‘á»™, viral

Pháº¡m vi: chá»‰ Ä‘á»c code, khÃ´ng sá»­a game, khÃ´ng commit. Sá»‘ dÃ²ng tÃ­nh trÃªn báº£n lÃ m viá»‡c hiá»‡n táº¡i (HEAD `be51cde`).
CÃ¡ch kiá»ƒm: Ä‘á»c code + cháº¡y tháº­t. CÃ´ng cá»¥ cháº¡y náº±m ngoÃ i repo (thÆ° má»¥c TEMP): bá»™ giáº£i import tháº³ng `nen.js`/`game/*.js`, vÃ  Playwright (Chromium headless, viewport 420x800 cÃ³ touch) má»Ÿ trang qua server tÄ©nh cá»•ng 4192.

## 0. Káº¿t quáº£ `npm run kiem`

```
80/80 mÃ n giáº£i Ä‘Æ°á»£c.   (má»i dÃ²ng "ok", cá»™t GiÃ¢y 0.0)
```

NÆ°á»›c ngáº¯n nháº¥t: Há»‘ Sá»¥t 4 â†’ 36, Cuá»™n Phim 9 â†’ 20, ThÃ¹ng HÃ ng 5 â†’ 21, Tia SÃ©t 4 â†’ 19.
LÆ°u Ã½: `kiem-man.mjs` (dÃ²ng 1, 7, cÃ¢u assert) vÃ  README cÃ²n ghi "16 mÃ n" / "40 mÃ n", Ä‘Ã£ cÅ©. Bá»™ kiá»ƒm chá»‰ chá»©ng minh "giáº£i Ä‘Æ°á»£c" vÃ  "lá»i giáº£i >= 3 nÆ°á»›c"; khÃ´ng Ä‘o Ä‘á»™ báº«y hay Ä‘á»™ dá»‘c khÃ³.

## 1. Báº£ng kiá»ƒm chá»©ng Aâ€“F

| Ã | Káº¿t luáº­n | Báº±ng chá»©ng |
|---|---|---|
| **A1** khÃ´ng localStorage / chá»n mÃ n / má»Ÿ khoÃ¡ | **ÄÃšNG** | TÃ¬m `localStorage\|sessionStorage` trong `*.js`, `*.html`, `game/*.js`: 0 káº¿t quáº£. Cháº¡y tháº­t: sau khi chÆ¡i, `Object.keys(localStorage)` = `[]`. MÃ n chuyá»ƒn báº±ng `moMan(n)` (`nen.js:277-278`), khÃ´ng cÃ³ mÃ n chá»n; nÃºt "â† mÃ n / mÃ n â†’" (`index.html:274`) vÃ  phÃ­m `n`/`p` (`nen.js:399-400`) nháº£y tá»± do, nÃªn cÅ©ng cháº³ng cÃ³ khoÃ¡. |
| **A2** F5 vá» mÃ n 1; hash chá»‰ lÆ°u tÃªn game | **ÄÃšNG** | `index.html:447` `location.hash = khoa`, `:467` Ä‘á»c láº¡i chá»‰ Ä‘á»ƒ má»Ÿ game. Cháº¡y tháº­t: Ä‘ang á»Ÿ "MÃ€N 3/20", reload â†’ "MÃ€N 1/20", hash váº«n `#lo`. |
| **A3** khÃ´ng Ä‘iá»ƒm / par / thá»i gian / sao / streak / daily | **ÄÃšNG** | `nen.js` chá»‰ giá»¯ `soMan`, `lichSu`, `xong` (`:270`). KhÃ´ng cÃ³ bá»™ Ä‘áº¿m nÆ°á»›c, khÃ´ng Ä‘á»“ng há»“. TrÃªn sÃ¢n chÆ¡i khÃ´ng cÃ³ pháº§n tá»­ nÃ o mang tÃªn sao/Ä‘iá»ƒm/thá»i gian (quÃ©t tháº­t: rá»—ng). GiÃ¡ trá»‹ "par" cÃ³ sáºµn mÃ  chÆ°a dÃ¹ng: `giai()` tráº£ Ä‘á»™ dÃ i lá»i giáº£i ngáº¯n nháº¥t. |
| **A4** xong mÃ n chá»‰ cÃ³ "Qua mÃ n - báº¥m phÃ­m báº¥t ká»³" | **ÄÃšNG** | `nen.js:362`. Cháº¡y tháº­t Há»‘ Sá»¥t mÃ n 1: bao = "Qua mÃ n â€” báº¥m phÃ­m báº¥t ká»³". ThÃªm: cháº¡m báº¥t ká»³ chá»— nÃ o trÃªn canvas cÅ©ng sang mÃ n (`nen.js:408`); sau khi tháº¯ng, nÃºt LÃ¹i vÃ´ hiá»‡u (`lui()` thoÃ¡t khi `xong`, `:378-380`). MÃ n cuá»‘i rá»“i vÃ²ng vá» mÃ n 1 (`:278`). |
| **B1** vuá»‘t dá»c ThÃ¹ng HÃ ng vÃ´ tÃ¡c dá»¥ng | **ÄÃšNG** | `xoay.js:58` `buoc()` tráº£ `null` cho `len`/`xuong`; `nen.js:353` `if (!kq) return;` thoÃ¡t im láº·ng (khÃ´ng rung, khÃ´ng bÃ¡o). Cháº¡y tháº­t (mobile, ThÃ¹ng HÃ ng): vuá»‘t dá»c vÃ  phÃ­m â†‘ Ä‘á»u khÃ´ng Ä‘á»•i canvas; vuá»‘t ngang thÃ¬ Ä‘á»•i. HÆ°á»›ng dáº«n chung `index.html:417` váº«n ghi "â†‘ â†“ â† â†’" cho cáº£ 4 game. ChÃº Ã½: mÅ©i tÃªn lÃªn/xuá»‘ng chá»‰ vÃ´ nghÄ©a á»Ÿ ThÃ¹ng HÃ ng; Tia SÃ©t/Há»‘ Sá»¥t/Cuá»™n Phim dÃ¹ng cáº£ 4 hÆ°á»›ng. |
| **B2** trÆ°á»ng `truoc` gÃ¡n vá»‹ trÃ­ SAU khi quay nÃªn hiá»‡u á»©ng rÆ¡i máº¥t tÃ¡c dá»¥ng | **SAI** | `xoay.js:98` Ä‘Ãºng lÃ  gÃ¡n vá»‹ trÃ­ Ä‘Ã£ quay, nhÆ°ng Ä‘Ã³ lÃ  cá»‘ Ã½: canvas tá»± xoay báº±ng `goc` (`ve`, `:168`), cÃ²n `truoc` lÃ  Ä‘iá»ƒm xuáº¥t phÃ¡t cá»§a Ä‘oáº¡n RÆ I (`:218-223`, `lerp(d.y, v.y, roiP)` vá»›i `v` lÃ  vá»‹ trÃ­ sau khi rÆ¡i xong á»Ÿ `onDinh`). Hiá»‡u á»©ng rÆ¡i hoáº¡t Ä‘á»™ng. Pháº§n nhá» Ä‘Ãºng: `roiP` trá»… `QUAY_MS*.75` (â‰ˆ315 ms) cáº£ khi Ä‘i bá»™, `quay=0` (`:218`), nÃªn bÆ°á»›c Ä‘i bá»™ trÃ´ng cháº­m ná»­a giÃ¢y dÃ¹ tráº¡ng thÃ¡i Ä‘Ã£ Ä‘á»•i ngay. Äá»c tá»« code, chÆ°a Ä‘o báº±ng máº¯t. |
| **C1** Há»‘ Sá»¥t Ä‘i vÃ o tÆ°á»ng im láº·ng | **ÄÃšNG** | `lo.js:41` `return null` khi gáº·p tÆ°á»ng â†’ `nen.js:353` thoÃ¡t, khÃ´ng `bao()`, khÃ´ng `rung()`. Cháº¡y tháº­t: báº¥m â†‘ vÃ o tÆ°á»ng, bao = `""`. Äá»‘i chiáº¿u: lá»—i "há»‘ quÃ¡ nhá» / váº­t quÃ¡ to" thÃ¬ CÃ“ bÃ¡o vÃ  rung (`lo.js:44-48`, `nen.js:354`). Cuá»™n Phim `thoi-gian.js:23` vÃ  ThÃ¹ng HÃ ng `xoay.js:70` cÅ©ng im láº·ng nhÆ° váº­y. |
| **C2** Äƒn sai thá»© tá»± lÃ  tá»± nhá»‘t; chá»‰ chum nÆ°á»›c lÃ m nhá» | **ÄÃšNG** | `lo.js:54` `them = v ? (v.chum ? -2 : 1) : 0`: Äƒn thÆ°á»ng +1, chá»‰ chum `-2`. Äo trÃªn Ä‘á»“ thá»‹ tráº¡ng thÃ¡i Ä‘áº§y Ä‘á»§: tá»‰ lá»‡ tráº¡ng thÃ¡i Ä‘Ã£ háº¿t Ä‘Æ°á»ng tháº¯ng (dead) mÃ n 3 = 67%, mÃ n 6 = 71%, mÃ n 15 = 83%, mÃ n 20 = 83%; trung bÃ¬nh ~55%. |
| **C3** cáº£nh bÃ¡o "BÃ­ rá»“i" dÃ¹ng BFS 20.000 nÃºt, mÃ n to cÃ³ thá»ƒ bÃ¡o sai hoáº·c khÃ´ng bÃ¡o | **ÄÃšNG Má»˜T PHáº¦N** | CÆ¡ cháº¿ Ä‘Ãºng: `nen.js:32` `capNut = 20000`, `:42` tráº£ `null`. NhÆ°ng `null` chá»‰ khiáº¿n KHÃ”NG bÃ¡o (`:373` chá»‰ bÃ¡o khi `=== false`), khÃ´ng bao giá» bÃ¡o sai. Äo tháº­t: láº¥y máº«u ~400 tráº¡ng thÃ¡i/mÃ n trÃªn cáº£ 80 mÃ n, 0 láº§n cháº¡m tráº§n; tráº¡ng thÃ¡i náº·ng nháº¥t ~364 ms (Há»‘ Sá»¥t mÃ n 12, 19) cháº¡y trÃªn luá»“ng chÃ­nh sau má»—i nÆ°á»›c, ká»ƒ cáº£ nÆ°á»›c bá»‹ cháº·n (`nen.js:354` gá»i `doBi()`), nÃªn báº¥m liÃªn tá»¥c vÃ o tÆ°á»ng lÃ m khá»±ng nháº¹. Rá»§i ro chá»‰ xuáº¥t hiá»‡n khi thÃªm mÃ n lá»›n hÆ¡n (Cuá»™n Phim mÃ n 2 Ä‘Ã£ cÃ³ 68.082 tráº¡ng thÃ¡i). |
| **D1** bÃ³ng ma Ä‘á»ƒ láº¡i khi Ä‘á»•i hÃ ng lÃ  vÄ©nh viá»…n trá»« khi cáº¯t; má»—i váº¿t dÃ¹ng má»™t láº§n | **ÄÃšNG** | `thoi-gian.js:28` thÃªm ma khi `dy !== 0`; chá»‰ `:39-42` xoÃ¡ ma (cÃ¹ng hÃ ng Ä‘Ã­ch) vÃ  `!daCat.has(o)` giá»›i háº¡n má»—i váº¿t 1 láº§n. |
| **D2** Ä‘i sai má»™t nÆ°á»›c lÃ  káº¹t háº³n | **ÄÃšNG Má»˜T PHáº¦N** | Tráº¡ng thÃ¡i káº¹t cÃ³ tháº­t: 61â€“99% tráº¡ng thÃ¡i dead (mÃ n 1 = 66%, mÃ n 17 = 99%, mÃ n 20 = 93%). NhÆ°ng khÃ´ng "háº³n": LÃ¹i `Z` khÃ´ng giá»›i háº¡n (`nen.js:378`) vÃ  "BÃ­ rá»“i: ... LÃ¹i (Z) hoáº·c chÆ¡i láº¡i (R)" tá»± hiá»‡n (`:373-374`), Ä‘o tháº­t khÃ´ng mÃ n nÃ o bá»‹ `null`. Váº¥n Ä‘á» tháº­t lÃ  ngÆ°á»i chÆ¡i má»›i khÃ´ng biáº¿t mÃ¬nh Ä‘Ã£ káº¹t tá»« máº¥y nÆ°á»›c trÆ°á»›c. |
| **D3** khÃ´ng xem trÆ°á»›c, khÃ´ng gá»£i Ã½ dÃ¹ cÃ³ bá»™ giáº£i | **ÄÃšNG** | KhÃ´ng cÃ³ hint/preview trong `*.js`, `index.html`. `scripts/giai.mjs` dÃ¹ng `game.buoc()` chung vá»›i trang chÆ¡i nÃªn cÃ³ thá»ƒ nhÃºng lÃ m gá»£i Ã½ (xem má»¥c 3). |
| **E1** hai tia vá» cÃ¹ng Ã´ nháº­p lÃ m má»™t, máº¥t tia khÃ´ng bÃ¡o | **ÄÃšNG** | `tach-doi.js:54` `sau.set(...)` khoÃ¡ theo Ã´, tia thá»© hai Ä‘Ã¨ lÃªn. Äo: 311 láº§n nháº­p xáº£y ra trÃªn 19/20 mÃ n, vÃ  trong 100% láº§n Ä‘Ã³ tráº¡ng thÃ¡i sau nháº­p háº¿t Ä‘Æ°á»ng tháº¯ng (`thang` cáº§n `tia.length === chau.length`, `:77`). Chá»‰ cÃ³ "BÃ­ rá»“i" chung chung hiá»‡n sau Ä‘Ã³, khÃ´ng nÃ³i "hai tia nháº­p". |
| **E2** cháº» thá»«a lÃ  khÃ´ng thá»ƒ tháº¯ng, game khÃ´ng bÃ¡o cÃ²n thá»«a/thiáº¿u | **ÄÃšNG Má»˜T PHáº¦N** | Äiá»u kiá»‡n tháº¯ng Ä‘Ã²i sá»‘ tia Ä‘Ãºng báº±ng sá»‘ cháº¥u (`tach-doi.js:77`) lÃ  Ä‘Ãºng, vÃ  khÃ´ng cÃ³ sá»‘ "thá»«a/thiáº¿u" trong UI. NhÆ°ng "cháº» thá»«a" khÃ´ng xáº£y ra: duyá»‡t toÃ n bá»™ tráº¡ng thÃ¡i 20 mÃ n, 0 tráº¡ng thÃ¡i cÃ³ tia > cháº¥u. Lá»—i tháº­t lÃ  THIáº¾U do nháº­p tia (E1). |
| **E3** gÆ°Æ¡ng G/B chá»‰ khÃ¡c láº­t áº£nh, khÃ³ Ä‘á»c nhanh | **ÄÃšNG Má»˜T PHáº¦N** | CÃ¹ng má»™t áº£nh `guong.svg`, `G` láº­t `scale(1)`, `B` láº­t `scale(-1)` (`tach-doi.js:149-159`); báº£n dá»± phÃ²ng lÃ  má»™t Ä‘Æ°á»ng chÃ©o (`:165-166`). Vá» logic thÃ¬ láº­t lÃ  Ä‘Ãºng hÆ°á»›ng gÆ°Æ¡ng. "KhÃ³ Ä‘á»c nhanh" lÃ  nháº­n xÃ©t vá» máº·t nhÃ¬n, tÃ´i chÆ°a Ä‘o Ä‘Æ°á»£c; nÃªn kiá»ƒm báº±ng thá»­ ngÆ°á»i chÆ¡i. |
| **F1** khÃ´ng áº£nh káº¿t quáº£ Ä‘á»ƒ share, khÃ´ng daily, khÃ´ng thÃ¡ch Ä‘áº¥u | **ÄÃšNG** | KhÃ´ng cÃ³ `navigator.share`, canvas-to-image, daily, hay mÃ£ mÃ n trong URL (quÃ©t `*.js/*.html` rá»—ng). Hash chá»‰ `#lo/#xoay/...` (`index.html:447`). |
| **F2** `thu-moc-cau.html` (4 clip láº·p) lÃ  tÃ i sáº£n viral, nÃªn lÃ m landing | **ÄÃšNG Má»˜T PHáº¦N** | CÃ³ tháº­t: 4 clip canvas tá»± láº·p, má»—i clip cÃ³ `chuKy` riÃªng (`thu-moc-cau.html:79, 122, 186, 239`) vÃ  vÃ²ng `requestAnimationFrame` (`:308-313`). Hiá»‡n lÃ  trang rá»i, khÃ´ng cÃ³ nÃºt "ChÆ¡i" ná»‘i sang `index.html`, khÃ´ng cÃ³ og:meta. `index.html` Ä‘Ã£ cÃ³ 4 clip canvas riÃªng (`VE_CLIP`), nÃªn cÃ¢n nháº¯c: dÃ¹ng `thu-moc-cau.html` lÃ m landing hay gá»™p, chÆ°a Ä‘Æ°á»£c quyáº¿t. |

## 2. Káº½ há»Ÿ thÃªm (tá»± tÃ¬m)

| # | Káº½ há»Ÿ | Báº±ng chá»©ng |
|---|---|---|
| G1 | PhÃ­m táº¯t trÃ¬nh duyá»‡t bá»‹ nuá»‘t: `Ctrl+D`, `Ctrl+S`, `Ctrl+A`... bá»‹ coi lÃ  `pháº£i/xuá»‘ng/trÃ¡i` vÃ  `preventDefault`; `Ctrl+R` cÃ²n reset mÃ n rá»“i reload. | `nen.js:394-396`, khÃ´ng lá»c `ctrlKey/metaKey/altKey`. Cháº¡y tháº­t: `Ctrl+D` â†’ `defaultPrevented = true`. |
| G2 | KhÃ´ng cÃ³ thÃ´ng bÃ¡o cho nÆ°á»›c bá»‹ cháº·n im láº·ng (tÆ°á»ng, â†‘â†“ á»Ÿ ThÃ¹ng HÃ ng, Ä‘á»‰nh kiá»‡n cao). | `lo.js:41`, `thoi-gian.js:23`, `xoay.js:58,70` â†’ `nen.js:353`. |
| G3 | Cuá»™n Phim: bÆ°á»›c lÃªn cá»­a khi chÆ°a nháº·t Ä‘á»§ `o` khÃ´ng tháº¯ng vÃ  khÃ´ng bÃ¡o thiáº¿u máº¥y. | `thoi-gian.js:46` (`lay.size === ...`), khÃ´ng cÃ³ chuá»—i `bao`. |
| G4 | Thang khÃ³ khÃ´ng khá»›p Ä‘á»™ dÃ i lá»i giáº£i: Cuá»™n Phim mÃ n 2 chá»‰ 9 nÆ°á»›c nhÆ°ng 68.082 tráº¡ng thÃ¡i, 75% dead; Cuá»™n Phim mÃ n 1 Ä‘Ã£ 9.686 tráº¡ng thÃ¡i, 66% dead; trong khi ThÃ¹ng HÃ ng mÃ n 1 chá»‰ 33 tráº¡ng thÃ¡i. Há»‘ Sá»¥t mÃ n 8 â†’ 9: 16 â†’ 27 nÆ°á»›c. Tia SÃ©t mÃ n 1 â†’ 3: 4 â†’ 11 nÆ°á»›c. | Äo báº±ng Ä‘á»“ thá»‹ tráº¡ng thÃ¡i Ä‘áº§y Ä‘á»§ (bá»™ Ä‘o á»Ÿ má»¥c 0). `man.js` xáº¿p mÃ n theo sá»‘ nÆ°á»›c, khÃ´ng theo Ä‘á»™ báº«y. |
| G5 | `doBi()` cháº¡y BFS cáº£ khi nÆ°á»›c bá»‹ cháº·n, trÃªn luá»“ng chÃ­nh. Äá»‰nh ~360 ms á»Ÿ Há»‘ Sá»¥t mÃ n 12/19. | `nen.js:354, 369-375`. |
| G6 | Vuá»‘t: ngÆ°á»¡ng 22 px cá»‘ Ä‘á»‹nh (`:412`), khÃ´ng phÃ¢n biá»‡t vuá»‘t vá»›i cháº¡m; cháº¡m vÃ o canvas sau khi tháº¯ng sáº½ nháº£y mÃ n mÃ  khÃ´ng báº¥m gÃ¬. | `nen.js:407-413`. |
| G7 | HÆ°á»›ng dáº«n phÃ­m dÃ¹ng chung cho 4 game; Há»‘ Sá»¥t mÃ´ táº£ "há»‘ cá»¡ N chá»‰ vÃ o Ä‘Æ°á»£c Ã´ thoÃ¡ng N máº·t" chá»‰ náº±m á»Ÿ Ä‘oáº¡n mÃ´ táº£ Ä‘áº§u, khÃ´ng nháº¯c láº¡i khi bá»‹ cháº·n á»Ÿ mÃ n Ä‘áº§u. | `index.html:417`. |
| G8 | `README`/`kiem-man.mjs` ghi 16 / 40 mÃ n, thá»±c táº¿ 80. | `README.md`, `scripts/kiem-man.mjs:1,7`. |
| G9 | KhÃ´ng tÃ¬m tháº¥y mÃ¢u thuáº«n `buoc()` â†” `ve()` vá» luáº­t. Há»‘ Sá»¥t: `ve` (`lo.js:136`) lÃ m má» váº­t Äƒn chÆ°a Ä‘Æ°á»£c dÃ¹ng cÃ¹ng Ä‘iá»u kiá»‡n vá»›i `buoc` (`:43-48`); ThÃ¹ng HÃ ng `ve` dÃ¹ng Ä‘Ãºng `truoc`. Chá»‰ cÃ³ Ä‘á»™ trá»… hoáº¡t áº£nh á»Ÿ B2. | Äá»c `lo.js:38-62,122-139`, `xoay.js:165-230`. |

## 3. Káº¿ hoáº¡ch sá»­a (Æ°u tiÃªn giáº£m dáº§n)

| Æ¯u | Viá»‡c | Tá»‡p | Äá»™ khÃ³ | Äá»•i luáº­t/mÃ n? |
|---|---|---|---|---|
| P0 | LÆ°u tiáº¿n Ä‘á»™: mÃ n hiá»‡n táº¡i + mÃ n Ä‘Ã£ xong + má»Ÿ khoÃ¡ mÃ n káº¿, hash `#lo/12` | `nen.js`, `index.html` | vá»«a | KhÃ´ng Ä‘á»•i luáº­t. `npm run kiem` khÃ´ng cáº§n cháº¡y láº¡i. |
| P0 | BÃ¡o khi nÆ°á»›c bá»‹ cháº·n (tÆ°á»ng, hÆ°á»›ng khÃ´ng dÃ¹ng): rung + 1 dÃ²ng chá»¯; sá»­a hÆ°á»›ng dáº«n phÃ­m theo game (ThÃ¹ng HÃ ng chá»‰ â†â†’) | `nen.js`, `index.html`, 4 `game/*.js` (tráº£ `{tt, bao}` thay `null`) | nhá»â€“vá»«a | CÃ³ Ä‘á»•i: `buoc()` tráº£ khÃ¡c `null` â†’ bá»™ giáº£i coi lÃ  "Ä‘á»©ng yÃªn" (`kq.tt === tt`). Pháº£i cháº¡y láº¡i `npm run kiem`. |
| P0 | Lá»c phÃ­m cÃ³ `ctrl/meta/alt` | `nen.js:392-401` | nhá» | KhÃ´ng. |
| P1 | MÃ n tháº¯ng: sá»‘ nÆ°á»›c, so vá»›i par (Ä‘á»™ dÃ i `giai()`), 1â€“3 sao; nÃºt "MÃ n káº¿ / ChÆ¡i láº¡i" thay "báº¥m phÃ­m báº¥t ká»³" | `nen.js`, `index.html`, tÃ­nh par ngoáº¡i tuyáº¿n vÃ o `man.js` | vá»«a | KhÃ´ng Ä‘á»•i luáº­t. Náº¿u ghi par vÃ o `man.js`, `tim-man.mjs` pháº£i sinh thÃªm. |
| P1 | Tia SÃ©t: bÃ¡o "hai tia nháº­p lÃ m má»™t" vÃ  Ä‘áº¿m "tia x / cháº¥u y" | `tach-doi.js`, `nen.js` (thÃªm `loai` thÃ´ng bÃ¡o) | nhá» | KhÃ´ng Ä‘á»•i luáº­t; náº¿u cháº·n nháº­p thÃ¬ Ä‘á»•i luáº­t vÃ  pháº£i cháº¡y `kiem`. |
| P1 | Gá»£i Ã½ 1 nÆ°á»›c: cháº¡y bá»™ giáº£i tá»« tráº¡ng thÃ¡i hiá»‡n táº¡i, hiá»ƒn thá»‹ nÆ°á»›c Ä‘áº§u; chá»‰ cho dÃ¹ng sau N láº§n "BÃ­ rá»“i"/theo sá»‘ lÆ°á»£t | `nen.js` (dÃ¹ng láº¡i `khoa`, BFS cá»§a `giai.mjs`), `index.html` | vá»«a | KhÃ´ng Ä‘á»•i luáº­t. Cáº§n cháº¡y trong Worker hoáº·c chia nhá», vÃ¬ Cuá»™n Phim cÃ³ tá»›i 68k tráº¡ng thÃ¡i. |
| P1 | Cáº£nh bÃ¡o "BÃ­ rá»“i" tiáº¿n sá»›m hÆ¡n + chuyá»ƒn BFS khá»i luá»“ng chÃ­nh; xá»­ lÃ½ `null` (hiá»‡n "chÆ°a cháº¯c") | `nen.js:32-60, 369-375` | vá»«a | KhÃ´ng. |
| P2 | Sáº¯p láº¡i thang khÃ³ theo Ä‘á»™ báº«y (tá»‰ lá»‡ dead, sá»‘ tráº¡ng thÃ¡i), khÃ´ng chá»‰ Ä‘á»™ dÃ i lá»i giáº£i | `scripts/tim-man.mjs`, `man.js` | lá»›n | CÃ³ Ä‘á»•i mÃ n â†’ cháº¡y láº¡i `npm run kiem` vÃ  `npm run tim-man`. |
| P2 | Hoáº¡t áº£nh ThÃ¹ng HÃ ng: bá» trá»… 315 ms khi Ä‘i bá»™ | `xoay.js:218` | nhá» | KhÃ´ng. |
| P2 | Tháº» chia sáº» + daily (má»¥c 4) | `nen.js`, `index.html`, file má»›i `chia-se.js` | vá»«aâ€“lá»›n | KhÃ´ng Ä‘á»•i luáº­t. |
| P3 | Landing: thÃªm nÃºt "ChÆ¡i" vÃ o `thu-moc-cau.html` + `og:meta`, hoáº·c gá»™p vÃ o `index.html` | `thu-moc-cau.html`, `index.html` | nhá» | KhÃ´ng. |
| P3 | Cáº­p nháº­t sá»‘ mÃ n (80) trong README, `kiem-man.mjs`; gáº¯n thÃªm kiá»ƒm "Ä‘á»™ báº«y" vÃ o bá»™ kiá»ƒm | `README.md`, `scripts/kiem-man.mjs` | nhá» | KhÃ´ng. |

## 4. Äá» xuáº¥t cáº¥u trÃºc (chá»‰ mÃ´ táº£, chÆ°a lÃ m)

**localStorage**, má»™t khoÃ¡ JSON, cÃ³ version:

```
key:   "bcc.v1"
value: {
  "lo":        { "cur": 11, "done": { "1": {"n": 5, "par": 4, "t": 1733000000}, "2": {...} } },
  "thoi-gian": { ... }, "xoay": { ... }, "tach-doi": { ... },
  "daily":     { "2026-12-01": {"game": "lo", "man": 7, "n": 18} },
  "streak":    { "n": 3, "last": "2026-12-01" }
}
```

- `cur` = mÃ n Ä‘ang chÆ¡i (chá»‰ sá»‘ 0-based), `done[mÃ n]` = sá»‘ nÆ°á»›c tá»‘t nháº¥t `n`, `par` láº¥y tá»« `giai()`, `t` = thá»i Ä‘iá»ƒm xong.
- Má»Ÿ khoÃ¡: mÃ n k chÆ¡i Ä‘Æ°á»£c khi `done[k-1]` tá»“n táº¡i (hoáº·c k = 1). PhÃ­m `n`/`p` chá»‰ Ä‘i tá»›i mÃ n Ä‘Ã£ má»Ÿ.
- Äá»c báº±ng `try/catch` (Safari private mode); sai phiÃªn báº£n thÃ¬ bá» khoÃ¡ cÅ©.

**Hash**: `#lo/12` = game `lo`, mÃ n 12 (1-based). Rá»—ng = chá»‰ má»¥c. Má»Ÿ trá»±c tiáº¿p mÃ n chÆ°a má»Ÿ khoÃ¡ thÃ¬ rÆ¡i vá» mÃ n Ä‘ang má»Ÿ, trá»« khi lÃ  thÃ¡ch Ä‘áº¥u (xem dÆ°á»›i). ThÃªm sá»± kiá»‡n `hashchange` (hiá»‡n chÆ°a cÃ³).

**Tháº» chia sáº»** (canvas 1080x1080, `toBlob` â†’ `navigator.share({files})`, dá»± phÃ²ng táº£i áº£nh):

```
Bá»N CÆ  CHáº¾ Â· Há»‘ Sá»¥t Â· MÃ n 12
â˜…â˜…â˜†  18 nÆ°á»›c (par 16)
Ã´ vuÃ´ng emoji tÃ³m táº¯t Ä‘Æ°á»ng Ä‘i:  â¬†â¬†âž¡â¬‡â€¦  (hoáº·c Ã´ Ä‘Ã£ Ä‘i)
link:  https://<host>/#lo/12
```

VÄƒn báº£n dá»± phÃ²ng má»™t dÃ²ng: `Há»‘ Sá»¥t #12 â˜…â˜…â˜† 18/16 â€” <link>`.

**Daily**: chá»n mÃ n theo ngÃ y, khÃ´ng cáº§n mÃ¡y chá»§. `chá»‰_sá»‘ = hash(ngÃ y UTC "YYYY-MM-DD") mod tá»•ng 80 mÃ n` â†’ game + mÃ n; má»i ngÆ°á»i cÃ¹ng ngÃ y ra cÃ¹ng mÃ n. Streak tÄƒng khi `daily[ngÃ y]` cÃ³ báº£n ghi vÃ  `last` = hÃ´m qua. Tháº» chia sáº» cá»§a daily thÃªm dÃ²ng `Daily 2026-12-01 Â· streak 3`.

**ThÃ¡ch Ä‘áº¥u báº¡n**: link `#lo/12?n=16` (n = sá»‘ nÆ°á»›c cá»§a ngÆ°á»i gá»­i); khi xong mÃ n, trang so "báº¡n 18 / há» 16" vÃ  hiá»‡n tháº» tráº£ lá»i. KhÃ´ng cáº§n mÃ¡y chá»§; cÅ©ng khÃ´ng chá»‘ng gian láº­n (ai cÅ©ng sá»­a Ä‘Æ°á»£c URL), cháº¥p nháº­n á»Ÿ báº£n Ä‘áº§u.


