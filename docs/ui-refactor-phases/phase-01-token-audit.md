# Phase 01 Token Audit

Ngay tao: 2026-08-17

Pham vi: Phase 01 chi thay doi token, font loading, alias mau va khai bao asset trinh bay. Khong thay route, API, store, payload, permission Zalo, timer, submit flow, backend hoac database.

## 1. File da thay doi

| File | Noi dung Phase 01 |
| --- | --- |
| `src/css/app.css` | Them he token 3 lop cho Mini App, remap legacy alias sang brand do-vang, them font stack va token texture trong dong. |
| `admin/src/styles.css` | Them he token 3 lop cho Admin voi density/table tokens rieng, remap legacy alias sang brand do-vang, them font stack va reduced motion. |

Khong them UI framework, icon package, route moi, component logic moi hoac backend change.

## 2. Token architecture

| Lop | Mini App | Admin |
| --- | --- | --- |
| Primitive | `--color-red-*`, `--color-gold-*`, `--color-neutral-*`, `--space-*`, font, radius, shadow, duration, z-index | Dung chung primitive brand voi Mini App, them scale Admin shell/z-index theo dashboard |
| Semantic | `--color-background`, `--color-surface`, `--color-text`, `--color-primary`, `--color-secondary`, status, focus, scrim, spacing | Cung semantic nhung surface/density phu hop dashboard desktop |
| Component | header, bottom nav, button, icon button, card, accordion, input, tab, badge, list row, modal, toast, skeleton | shell, sidebar, header, card, button, input, table, modal, toast, badge, skeleton |
| Legacy alias | `--primary`, `--ds-primary`, `--surface`, `--text-*`, `--success`, `--warning`, `--danger` | `--background`, `--surface`, `--primary`, `--green`, `--purple`, `--orange`, `--danger`, `--shadow` |

## 3. Color and contrast check

Contrast duoc tinh bang WCAG relative luminance.

| Pair | Ratio | Ket luan |
| --- | ---: | --- |
| Primary red `#8f000d` on white | 9.66:1 | Dat AA/AAA cho text thuong |
| White on primary red `#8f000d` | 9.66:1 | Dat AA/AAA cho text thuong |
| Gold `#d4af37` on white | 2.10:1 | Khong dung vang lam text nho tren nen trang |
| Neutral text `#161b25` on gold `#d4af37` | 8.20:1 | Dung duoc cho CTA/card vang |
| Secondary text `#475467` on white | 7.69:1 | Dat AA |
| Muted text `#667085` on white | 4.97:1 | Dat AA, can than voi font nho |
| Focus gold on neutral 900 | 8.20:1 | Dat focus/control contrast |
| Error `#d92d20` on white | 4.83:1 | Dat AA |
| Success `#067647` on white | 5.69:1 | Dat AA |
| Warning `#b54708` on white | 5.43:1 | Dat AA |

Quy tac: vang kim la accent/nen/outline/focus, khong dung lam body text tren nen trang neu khong co nen dam hoac text dark.

## 4. Asset and typography

| Hang muc | Quyet dinh |
| --- | --- |
| Heading font | `Plus Jakarta Sans`, fallback `Be Vietnam Pro`, `Inter`, system UI |
| Body/UI font | `Be Vietnam Pro`, fallback `Inter`, system UI |
| Production caveat | Hien van dung Google Fonts import nhu file cu; truoc production nen self-host font hoac chap nhan fallback neu Zalo/network chan font. |
| Trong dong texture | Khai bao `--pattern-trong-dong-url`, size va opacity token; chua gan vao layout de tranh thay doi bo cuc trong Phase 01. |
| Image CLS | Phase 01 chi khai bao token/asset rule; width/height/aspect-ratio cu the se gan theo tung component/page phase sau. |

## 5. Migration list for hard-coded styles

Do Phase 01 khong duoc sua layout man hinh, cac hard-code con lai duoc de lai cho dung phase:

| Khu vuc | So luong hien tai | Phase migrate |
| --- | ---: | --- |
| Inline style occurrences trong `src/pages` va `src/components` | 342 | Phase 02-06 theo component/page |
| Color/rgba/hsl occurrences trong `src/pages` va `src/components` | 90 | Phase 02-06 theo component/page |
| Color/rgba/hsl occurrences trong `src/css/app.css` | 174 | Giam dan khi migrate shared/page classes |
| Color/rgba/hsl occurrences trong `admin/src/styles.css` | 181 | Phase 08 Admin |

Nhan dien uu tien:

| File/nhom | Ly do de sau |
| --- | --- |
| `src/components/BottomNav.tsx`, `ComingSoon.tsx` | Thuoc Phase 02 shared shell/component. |
| `src/pages/index/index.tsx` | Thuoc Phase 03 home page. |
| `src/pages/feedback/*`, `src/pages/booking/*` | Thuoc Phase 05 workflow cong dan, can giu validation/payload. |
| `src/pages/quiz/*` va external pages | Thuoc Phase 06, can giu timer/external behavior. |
| `admin/src/styles.css` hard-code sau token | Thuoc Phase 08 de tranh tron Mini App va Admin density. |

## 6. Completion status

| Tieu chi Phase 01 | Trang thai |
| --- | --- |
| Token 3 lop co naming/purpose/ownership | Done |
| Mini App va Admin dung chung primitive do-vang | Done |
| Component/density Mini App va Admin tach rieng | Done |
| Legacy alias giu de tranh diff lon | Done |
| Motion tokens va reduced motion | Done; Mini App co san, Admin da them |
| Khong thay doi chuc nang/route/API/store | Done |
| Hard-coded color con lai co migration list | Done |

