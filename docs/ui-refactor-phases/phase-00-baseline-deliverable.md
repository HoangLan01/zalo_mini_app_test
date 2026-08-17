# Phase 00 Baseline Deliverable

Ngay tao: 2026-08-17

Pham vi: kiem ke giao dien hien tai de khoa hop dong hanh vi truoc khi refactor UI. Phase nay chi tao tai lieu, khong sua source runtime cua Mini App, Admin, backend, route, store, API, quyen Zalo hoac du lieu.

## 1. Trang thai Git truoc Phase 00

Lenh da chay: `git status --short`.

File dang co thay doi tu truoc va khong ghi de trong Phase 00:

| Trang thai | File |
| --- | --- |
| M | `src/components/BottomNav.tsx` |
| M | `src/components/ComingSoon.tsx` |
| M | `src/components/PageHeader.tsx` |
| M | `src/css/app.css` |
| M | `src/pages/index/index.tsx` |
| ?? | `docs/design-system.md` |
| ?? | `docs/ui-refactor-phases/` |
| ?? | `images/new_images/` |
| ?? | `new_design/` |

Ghi chu: cac file source runtime dang modified duoc xem la thay doi co san cua nguoi dung. Phase 00 chi them file baseline nay va cap nhat checklist phase neu co the lam an toan.

## 2. Nguon thiet ke da khoa

| Nguon | Trang thai baseline |
| --- | --- |
| `new_design/*.md` | Co 9 file Markdown. Tat ca dang cung mot SHA-256, tuc la cung noi dung spec Civic Horizon. |
| `images/new_images/giao_dien1.jpg` den `giao_dien12.jpg` | 12 anh mockup man hinh mobile, moi anh 1080 x 2340 theo dot kiem tra truoc. |
| `images/new_images/trong_dong.png` | Anh hoa tiet trong dong, dung nhu asset trang tri/nen/brand pattern. |

Huong thiet ke duoc phep ap dung o cac phase sau: do tram/burgundy, vang kim/cam, nen xam mat lanh, card trang bo goc lon, icon net, typography hien dai, mobile-first toi da 768px.

Khac biet giua mockup va code, khong tu trien khai trong UI-only:

| Khac biet | Ket luan Phase 00 |
| --- | --- |
| Mockup co bottom nav 4 muc | Code hien tai chi co `Trang chu` va hanh dong `Nhan tin OA`; Phase sau chi restyle neu chua co chap thuan them route/tinh nang. |
| Mockup co man `Tong hop` | `src/app.tsx` chua co route tuong ung; khong tao route moi trong refactor UI-only. |
| Mockup co profile day du | `/profile` hien la `ComingSoon`; khong them luong profile/permission moi neu chua duoc phe duyet functional scope. |

## 3. Route Matrix Mini App

Bottom nav dang render toan cuc trong `src/app.tsx` sau `AnimationRoutes`, vi vay mac dinh xuat hien o moi route, tru khi component tu an bang CSS/logic hien tai.

| Route | Component | Du lieu/contract | Handler/navigation | Trang thai can giu |
| --- | --- | --- | --- | --- |
| `/` | `IndexPage` | `useUserStore.userInfo`; noi dung quick/public/explore noi bo | `navigate(path)`, modal loai phan anh, `openChat` OA + `zalo.me` fallback | User null, modal open/close, OA loi |
| `/feedback` | `FeedbackIndexPage` | `GET /api/feedbacks/me?page=1&limit=20` | tab local, detail, create voi state `{ type }` | Loading, empty, error snackbar |
| `/feedback-create` | `FeedbackCreatePage` | `POST /api/feedbacks`, `POST /api/upload` khi co anh | `authorize`, `getLocation`, `chooseImage`, submit, replace ve `/feedback` | Chua cap quyen vi tri, upload anh, dang submit, validate loi |
| `/feedback-detail` | `FeedbackDetailPage` | `GET /api/feedbacks/:id` tu `location.state.id` | Doc chi tiet theo id | Thieu id, loading, error, image/status |
| `/booking` | `BookingIndexPage` | `GET /api/bookings/me?page=1&limit=20` | navigate `/booking-create` | Loading, empty, error snackbar |
| `/booking-create` | `BookingCreatePage` | `POST /api/bookings` voi field/date/time/contact | submit, timeout 1000ms, replace ve `/booking` | Validate phone, validate mo ta, dang submit |
| `/heritage` | `HeritageIndexPage` | `useHeritageStore.heritages` local | search local, navigate detail state `{ id }` | Empty search, gallery thumbnail |
| `/heritage-detail` | `HeritageDetailPage` | `useHeritageStore.getHeritageById(id)` | id tu state/search fallback hien tai | Thieu id/not found, HTML content |
| `/rating` | `ReviewPage` | Local form state hien tai | `chooseImage`, `openChat`, submit local, timeout ve `/` | Dang submit, anh toi da 3, bot chat draggable |
| `/events` | `EventsIndexPage` | `GET /api/events?status=:status&page=1&limit=50` | status filter, navigate detail voi state + query id | Loading, empty, error, 3 status |
| `/events-detail` | `EventsDetailPage` | `GET /api/events/:id` | id tu state/query | Loading, error, image gallery, date format |
| `/education` | `ComingSoon` | Khong co API | Back `navigate(-1)` | Placeholder only |
| `/planning` | `ComingSoon` | Khong co API | Back `navigate(-1)` | Placeholder only |
| `/services` | `ComingSoon` | Khong co API | Back `navigate(-1)` | Placeholder only |
| `/social-security` | `ComingSoon` | Khong co API | Back `navigate(-1)` | Placeholder only |
| `/health` | `ComingSoon` | Khong co API | Back `navigate(-1)` | Placeholder only |
| `/profile` | `ComingSoon` | Khong co API | Back `navigate(-1)` | Placeholder only, khong build profile moi |
| `/quiz` | `QuizIndexPage` | `GET /api/quiz/topics`, `GET /api/quiz/topics/:topicId/sets` | chon topic, result/take theo state `{ setId }` | Loading topics/sets, empty, error |
| `/quiz-take` | `QuizTakePage` | `GET /api/quiz/sets/:setId`, `POST /api/quiz/sets/:setId/attempts/start`, `POST /api/quiz/attempts/:attemptId/submit` | timer, modal xac nhan, auto submit het gio, replace result | Timer, submit modal, expired, dang submit |
| `/quiz-result` | `QuizResultPage` | `GET /api/quiz/sets/:setId/result`, `GET /api/quiz/sets/:setId/leaderboard` | thieu setId replace ve `/quiz` | Loading, error, leaderboard empty |
| `/dvc` | `DvcPage` | Khong co API noi bo | Loading fake 2000ms, external URL helper neu page dung | Loading, external fallback |
| `/ihanoi` | `IhanoiPage` | Khong co API noi bo | Loading fake 2000ms, external URL | Loading, external fallback |
| `/vneid` | `VneidPage` | Khong co API noi bo | Loading fake 2000ms, external URL | Loading, external fallback |
| `/ttdt` | `TtdtPage` | Khong co API noi bo | Loading fake 2000ms, external URL | Loading, external fallback |
| `*` | `ComingSoon` | Khong co API | Back `navigate(-1)` | 404/placeholder |

## 4. API, Store va SDK Contract

### API helper chung

| Contract | Gia tri can giu |
| --- | --- |
| Base URL | `VITE_API_URL` neu co; local dev fallback `http://localhost:3001`; non-dev bat buoc co env. |
| Auth | `getZaloAccessToken()` -> `POST /api/auth/login`; dev-only fallback `POST /api/auth/dev-login` khi `VITE_ENABLE_DEV_AUTH=true`. |
| Token | Luu `mini_app_jwt` trong `localStorage`; gap 401 thi clear token va login lai mot lan. |
| Envelope | `{ success: true, data }` hoac `{ success: false, error: { code, message } }`. |
| Upload feedback | `POST /api/upload` voi `FormData.files`; khong set `Content-Type` thu cong. |

### Store noi bo

| Store | Method | Endpoint/nguon |
| --- | --- | --- |
| `useUserStore` | `fetchUser` | Zalo SDK `getUserInfo`; khong goi API backend. |
| `useEventStore` | `fetchEvents(status)` | `/api/events?status=:status&page=1&limit=50` |
| `useEventStore` | `fetchEvent(id)` | `/api/events/:id` |
| `useHeritageStore` | `getHeritageById(id)` | Du lieu local trong store, co anh import tu root. |
| `useQuizStore` | `fetchTopics` | `/api/quiz/topics` |
| `useQuizStore` | `fetchSetsByTopic(topicId)` | `/api/quiz/topics/:topicId/sets` |
| `useQuizStore` | `fetchSet(setId)` | `/api/quiz/sets/:setId` |
| `useQuizStore` | `startAttempt(setId)` | `POST /api/quiz/sets/:setId/attempts/start` |
| `useQuizStore` | `submitAttempt(attemptId, payload)` | `POST /api/quiz/attempts/:attemptId/submit` |
| `useQuizStore` | `fetchResult(setId)` | `/api/quiz/sets/:setId/result` |
| `useQuizStore` | `fetchLeaderboard(setId)` | `/api/quiz/sets/:setId/leaderboard` |

### Zalo SDK va URL ngoai

| API | Noi dung baseline | Pham vi UI-only |
| --- | --- | --- |
| `openChat` | Dung o home, bottom nav, rating/review; fallback `window.open('https://zalo.me/:oaId')`. | Chi restyle nut/entry point; khong doi OA id, payload, fallback. |
| `chooseImage` | Feedback create va rating/review, toi da 3 anh. | Chi restyle picker/preview; khong doi upload contract. |
| `authorize` + `getLocation` | Feedback create xin `scope.userLocation` roi lay toa do. | Chi restyle state quyen/vi tri; khong auto-request tren app entry. |
| `openWebview` | `openExternalUrl(url)` dung Zalo webview, fallback browser. | Chi restyle card/link; khong doi URL dich neu chua duoc duyet. |
| `getAccessToken`, `getUserInfo`, `getPhoneNumber` | Helper auth/profile/phone token. | Khong doi consent/auth behavior trong UI refactor. |

## 5. Navigation Snapshot

| Luong | Baseline |
| --- | --- |
| Header back | `PageHeader` dung `navigate(-1)`. |
| ComingSoon back | `ComingSoon` dung `navigate(-1)`. |
| Bottom nav Home | `navigate('/', { replace: true })`. |
| Feedback create success | `navigate('/feedback', { replace: true, state: { type } })`. |
| Booking create success | Cho 1000ms roi `navigate('/booking', { replace: true })`. |
| Events detail | `navigate('/events-detail?id=...', { state: { id } })`. |
| Heritage detail | `navigate('/heritage-detail', { state: { id } })`. |
| Quiz take/result | Dung `state.setId`; thieu `setId` thi replace ve `/quiz`. |
| External services | Qua `openExternalUrl` / webview fallback, khong phai route noi bo. |

## 6. Admin View Matrix

Admin la desktop-first dashboard rieng, khong ap layout mobile cua Mini App mot cach may moc.

| View mode | Nhan dien | Contract/API chinh |
| --- | --- | --- |
| `dashboard` | Tong quan he thong | Dashboard summaries, pending bookings/feedbacks, quiz overview |
| `bank` | Ngan hang cau hoi | `/api/admin/quiz/topics`, `/api/admin/quiz/topics/archived` |
| `create` | Them cau hoi moi | Tao topic/set/question theo form hien tai |
| `guide` | Huong dan su dung | Noi dung static trong Admin |
| `events` | Quan ly su kien | `/api/admin/events`, upload `/api/upload?purpose=event` |
| `bookings` | Quan ly lich hen | `/api/admin/bookings/summary`, `/api/admin/bookings?...` |
| `feedbacks` | Phan anh, kien nghi | `/api/admin/feedbacks/summary`, `/api/admin/feedbacks?...` |
| `news` | Tin tuc & su kien | View config co san, khong tu them API neu chua co |
| `procedures` | Thu tuc hanh chinh | View config co san, khong tu them API neu chua co |
| `users` | Quan ly nguoi dung | Quan ly user theo logic hien tai |
| `admins` | Quan tri vien | `/api/admin/accounts`, `/api/admin/audit-logs?limit=50` |
| `settings` | Cai dat he thong | Cau hinh hien tai cua Admin |

Admin auth contract can giu:

| Chuc nang | Endpoint |
| --- | --- |
| Dang nhap | `POST /api/auth/admin/login` |
| Doi mat khau | `POST /api/auth/admin/change-password` |
| Lay tai khoan hien tai | `GET /api/auth/admin/me` |
| Dang xuat | `POST /api/auth/admin/logout` |
| Session invalid | 401/403 se dispatch `admin-session-invalid` neu khong phai login |

## 7. Baseline visual va trang thai kho tai tao

Chua chup screenshot runtime trong Phase 00 nay. Ly do: muc tieu phase la khoa contract bang source va tai lieu, worktree dang co thay doi UI san cua nguoi dung; viec chay/chup local co the chi phan anh trang thai dang lam do dang. Bo baseline visual tam thoi duoc gan voi `images/new_images/*` va se can Playwright/Zalo-device snapshot rieng truoc Phase 09 neu can bang chung pixel.

Trang thai kho tai tao can giu trong checklist QA:

| Man hinh | Trang thai |
| --- | --- |
| Feedback create | Chua cap quyen vi tri, tu choi quyen, khong lay duoc toa do, upload anh loi, submit loi |
| Feedback list/detail | Danh sach rong, API loi, thieu id detail |
| Booking | Danh sach rong, phone khong hop le, submit dang xu ly, API loi |
| Quiz | Khong co topic/set, timer dang chay, het gio auto submit, modal xac nhan, leaderboard rong |
| Events | 3 filter status, danh sach rong, detail thieu id, API loi |
| Heritage | Search khong co ket qua, detail khong tim thay |
| External pages | Loading 2000ms, webview loi va fallback browser |
| Zalo OA | `openChat` loi va fallback `zalo.me` |
| Admin | 401/403 session invalid, upload event loi, bang rong, modal/form validation |

## 8. File duoc phep sua o cac phase sau

Nguyen tac chung: chi sua giao dien, layout, CSS tokens, component presentation va markup can thiet de gan class/structure. Khong doi request body, endpoint, route, store semantics, auth/permission, backend, database, migration, hoac Admin API behavior.

| Phase sau | File co the sua neu can | Khong duoc sua |
| --- | --- | --- |
| Phase 01 tokens/assets | `src/css/app.css`, co the them CSS token file neu duoc import an toan; `admin/src/styles.css` cho admin tokens | `src/services/api.ts`, store, backend |
| Phase 02 shared components | `src/components/PageHeader.tsx`, `BottomNav.tsx`, `ComingSoon.tsx`, CSS lien quan | Route moi, bottom nav tinh nang moi, OA id |
| Phase 03 home | `src/pages/index/index.tsx`, CSS home | Handler navigate/openChat, data contract |
| Phase 04 content | `src/pages/events/*`, `src/pages/heritage/*`, CSS lien quan | Endpoint event, local heritage data |
| Phase 05 citizen workflows | `src/pages/feedback/*`, `src/pages/booking/*`, CSS lien quan | Payload, validation nghiep vu, upload/auth/location behavior |
| Phase 06 quiz/external/placeholder | `src/pages/quiz/*`, `src/pages/dvc/*`, `src/pages/ihanoi/*`, `src/pages/vneid/*`, `src/pages/ttdt/*`, `ComingSoon` CSS | Timer/submit logic, external URLs |
| Phase 07 summary/profile | Chi restyle placeholder hien co neu chua co scope functional | Tao route `Tong hop`, build profile permission moi |
| Phase 08 admin | `admin/src/main.tsx` presentation markup/class, `admin/src/styles.css` | Admin endpoints, auth, CRUD behavior |
| Phase 09 QA | Docs/test checklist, visual test artifacts | Logic he thong |

## 9. Tieu chi Phase 00

| Tieu chi | Trang thai |
| --- | --- |
| Moi route trong `src/app.tsx` co dong doi chieu | Done |
| Moi view Admin trong `VIEW_CONFIG` co dong doi chieu | Done |
| Khong sua file source runtime trong phase nay | Done |
| Khoang trong giua mockup va he thong duoc danh dau khong tu trien khai | Done |
| Co baseline screenshot hoac danh sach man chua chup | Done, dang ghi la chua chup runtime va ly do |

