# TaskFlow

**Türkçe** | [English](#english)

React ve TypeScript ile geliştirilmiş, görev yönetimi ve odaklanma araçlarını kişiselleştirilebilir bir çalışma alanında birleştiren üretkenlik uygulaması.

🚀 [TaskFlow'u Canlı İncele](https://task-flow-app-rho-nine.vercel.app)

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)

[GitHub deposu](https://github.com/Goncayvz/TaskFlow-app) · [Portföy](https://gonca-yavuz-portfolyo-4xcu.vercel.app/)

## Özellikler

- **Görev yönetimi:** Görev oluşturma, düzenleme ve silme; öncelik, son tarih, durum filtreleri ve alt görev takibi.
- **Odaklanma:** Özelleştirilebilir çalışma ve mola süreleri, tamamlanan oturum geçmişi, ses efektleri ve isteğe bağlı arka plan sesi. YouTube bağlantıları gömülü oynatıcıda; doğrudan MP3/AAC bağlantıları ses öğesinde oynatılır.
- **Üretkenlik:** Pomodoro oturumlarından XP, günlük çalışma serisi ve ilerlemeye bağlı rozetler.
- **Analiz:** Görev ve üretkenlik özetleri ile Recharts tabanlı grafikler.
- **Kişiselleştirme mağazası:** XP ile ürün satın alma ve envanterden etkinleştirme. İkonlar, profil süslemeleri, koleksiyonlar ve diğer kozmetikler.
- **Görünüm:** Birbirinden bağımsız seçilebilen 12 tema ve 8 arka plan.
- **Profil:** Avatar ve profil bilgileri, istatistikler, rozetler ve etkin kozmetiklerin görünümü.
- **Türkçe ve İngilizce arayüz.**
- **Yerel kalıcılık:** Kullanıcı, görev, ilerleme ve tercih verileri tarayıcı LocalStorage alanında saklanır.
- **Erişilebilirlik:** Klavye ile menü/modal etkileşimi, modal odak yönetimi ve azaltılmış hareket tercihine saygı.

## Ekran görüntüleri

### Gösterge paneli

![TaskFlow gösterge paneli](docs/screenshots/Ekran%20g%C3%B6r%C3%BCnt%C3%BCs%C3%BC%202026-12-15%20171824.png)

### Görev yönetimi

![Görev oluşturma ve düzenleme formu](docs/screenshots/dashboard-task-creation.png)

### Alt görevler

![Alt görev ekleme ve görev kartlarında ilerleme](docs/screenshots/subtasks.png)

### Odak modu

![Pomodoro zamanlayıcısı ve ses ayarları](docs/screenshots/focus.png)

### Analizler

![Görev ve üretkenlik analizleri](docs/screenshots/analytics.png)

### Rozetler

![Rozet koleksiyonu ve ilerleme](docs/screenshots/badges.png)

### Mağaza

![Tema ve kozmetik mağazası](docs/screenshots/store.png)

## Teknolojiler

| Teknoloji | Nerede kullanılıyor | İhtiyaç ve fayda |
|---|---|---|
| React | `src/pages/`, `src/components/` | Arayüzü yeniden kullanılabilir bileşenlerle kurar ve etkileşimli ekranları günceller. |
| TypeScript | `src/**/*.ts`, `src/**/*.tsx` | Görev, kullanıcı ve mağaza verilerini tiplerle tanımlar; bileşen ve yardımcı işlevlerde tip kaynaklı hataları azaltmaya yardımcı olur. |
| Vite | `vite.config.js`, `package.json` | Geliştirme sunucusunu ve üretim derlemesini sağlar; hızlı yerel geliştirme sunar. |
| Tailwind CSS | TSX sınıfları, `@tailwindcss/vite` | Arayüz yerleşimi ve durum stillerini yardımcı sınıflarla oluşturur; bileşen bazlı stil geliştirmesini hızlandırır. |
| React Router | `src/App.tsx` | Dashboard, görev, odak, analiz, profil, rozet ve mağaza sayfaları arasında istemci tarafı yönlendirme sağlar. |
| Context API | `src/context/` | Kullanıcı, dil, tema, bildirim ve ilerleme durumunu ilgili bileşenlere paylaşır; prop aktarımını azaltır. |
| LocalStorage | `src/utils/`, context sağlayıcıları | Görevleri, kullanıcı bilgilerini, ilerlemeyi ve tercihleri sunucu olmadan tarayıcıda saklar. |
| Recharts | `src/pages/Analytics.tsx` | Analiz verilerini etkileşimli grafiklerde gösterir; React ile uyumlu grafik bileşenleri sağlar. |
| Vitest | `src/**/*.test.*`, `npm test` | Yardımcı işlevleri, veri katmanını ve context mantığını hızlıca doğrular. |
| Playwright | `e2e/`, `playwright.config.ts` | Masaüstü ve mobil Chromium üzerinde gerçek tarayıcı kullanıcı akışlarını çalıştırır. |
| Axe (`@axe-core/playwright`) | `e2e/accessibility.spec.ts` | Seçili sayfa ve temalarda otomatik erişilebilirlik ihlallerini tarar; manuel WCAG incelemesinin yerini almaz. |
| ESLint | `eslint.config.js`, `npm run lint` | Kaynak kodda statik kalite ve kod standardı kontrolleri yapar. |
| Git ve GitHub | Sürüm geçmişi ve [depo](https://github.com/Goncayvz/TaskFlow-app) | Değişiklik geçmişi, kod barındırma ve proje paylaşımı sağlar. |

## Mimari

- **Bileşen tabanlı arayüz:** Sayfa, ortak bileşen ve stiller `src/pages/`, `src/components/` ve `src/styles/` altında düzenlenir.
- **Paylaşılan durum:** Context sağlayıcıları kullanıcı, dil, tema, bildirim ve oyunlaştırma durumunu yönetir.
- **Tipli veri modelleri:** `src/data/types.ts` görev ve diğer alanların veri tiplerini tanımlar.
- **Yerel veri katmanı:** Depolama işlemleri `src/utils/` içinde ayrıştırılmıştır. Uygulama verileri tarayıcıya özeldir; bu sürümde sunucu eşitlemesi yoktur.
- **Otomatik kontroller:** Vitest birim testleri ve Playwright uçtan uca testleri farklı seviyelerde davranışları doğrular.

## JavaScript'ten TypeScript'e Geçiş

Proje başlangıçta JavaScript ve JSX ile geliştirilmiş, daha sonra TypeScript ve TSX'e taşınmıştır. Sürüm geçmişinde eski `.jsx`/`.js` kaynakları ve güncel `.tsx`/`.ts` dosyaları görülebilir.

Dönüşümün hedefleri tip güvenliğini artırmak, tip kaynaklı hataları azaltmak, veri modellerini açıkça tanımlamak, okunabilirliği ve bakımı kolaylaştırmak ve kod tabanının sürdürülebilirliğini desteklemekti. React bileşenlerinde prop ve durum türleri; Context API yapılarında paylaşılan değerler; yardımcı işlevlerde giriş ve dönüş tipleri; `src/data/types.ts` içinde uygulama modelleri tanımlanır. `npm run typecheck` TypeScript kontrolünü çalıştırır.

Güncel görev, odaklanma, mağaza, tema, profil ve analiz özellikleri TypeScript tabanlı kaynaklarda yer alır. Bu README güncellemesi uygulama kodunu veya özelliklerini değiştirmez.

## Kurulum

```bash
git clone https://github.com/Goncayvz/TaskFlow-app.git
cd TaskFlow-app
npm install
npm run dev
```

Vite geliştirme sunucusu varsayılan olarak `http://localhost:5173` adresinde açılır.

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Vite geliştirme sunucusunu başlatır. |
| `npm test` | Vitest testlerini çalıştırır. |
| `npm run test:e2e` | Playwright tarayıcı testlerini çalıştırır. |
| `npm run typecheck` | TypeScript tip kontrolünü çalıştırır. |
| `npm run lint` | ESLint kontrollerini çalıştırır. |
| `npm run build` | Üretim derlemesi oluşturur. |
| `npm run preview` | Üretim derlemesini yerel olarak önizler. |

## Son doğrulanan test sonuçları

| Kontrol | Sonuç |
|---|---|
| Vitest | 12 test dosyası, 60 test başarılı |
| Playwright | 70 test başarılı, 4 test atlandı |
| TypeScript | `npm run typecheck` başarılı |
| ESLint | `npm run lint` başarılı |
| Üretim derlemesi | `npm run build` başarılı |

Playwright masaüstü ve mobil Chromium projelerini kullanır. Atlanan testler, yalnızca mobil menüde anlamlı olan etkileşimleri masaüstü projesinde veya dokunmatik cihazlarda kapalı olan imleç izini mobil projede tekrar çalıştırmamak için yapılandırılmıştır. Test sayıları zaman içinde değişebilir; güncel sonuç için komutları yeniden çalıştırın.

Axe taramaları testlerde tanımlı yedi ana sayfada 12 tema için masaüstü ve mobil görünümde çalışır. Ayrıca görev görünümünde sekiz arka plan için kontrast senaryoları ve modal/menü akışları taranır. Bu otomatik kontroller WCAG uygunluğunun tamamını kanıtlamaz; Lighthouse puanı bu projede ölçülmüş veya raporlanmış değildir.

## Proje yapısı

```text
.
├── e2e/                 # Playwright tarayıcı testleri
├── docs/screenshots/    # README ekran görüntüleri
├── public/              # Statik görseller ve ikonlar
├── src/
│   ├── components/      # Yeniden kullanılabilir React bileşenleri
│   ├── context/         # Context API sağlayıcıları
│   ├── data/            # Tipler ve ürün/görev verileri
│   ├── layouts/         # Sayfa yerleşimleri
│   ├── pages/            # Uygulama ekranları
│   ├── styles/           # Sayfa ve bileşen stilleri
│   └── utils/            # Depolama ve yardımcı işlevler
├── package.json
├── playwright.config.ts
├── vite.config.js
└── README.md
```

## Planlanan geliştirmeler

Uygulama şu anda tarayıcı LocalStorage alanını kullanır. Sunucu tarafı kalıcılık ve cihazlar arası eşitleme mevcut özelliklerden ayrı, olası gelecek geliştirmelerdir.

## English

[Türkçe](#taskflow) | **English**

TaskFlow is a productivity app built with React and TypeScript. It brings task management and focus tools together in a customizable workspace.

🚀 [View TaskFlow Live](https://task-flow-app-rho-nine.vercel.app)

[GitHub repository](https://github.com/Goncayvz/TaskFlow-app) · [Portfolio](https://gonca-yavuz-portfolyo-4xcu.vercel.app/)

### Features

- **Task management:** Create, edit, and delete tasks; set priority and due dates; filter by status; and track subtasks.
- **Focus:** Customizable work and break durations, completed-session history, sound effects, and optional background audio. YouTube links use an embedded player; direct MP3/AAC links play through an audio element.
- **Productivity:** Earn XP from Pomodoro sessions, maintain daily work streaks, and progress through badges.
- **Analytics:** Task and productivity summaries with Recharts-based charts.
- **Cosmetics store:** Purchase products with XP and equip them from inventory. Includes icons, profile decorations, collections, and other cosmetics.
- **Appearance:** 12 themes and 8 backgrounds that can be selected independently.
- **Profile:** Avatar and profile details, statistics, badges, and equipped cosmetics.
- **Turkish and English interface.**
- **Local persistence:** User, task, progression, and preference data are stored in browser LocalStorage.
- **Accessibility:** Keyboard interaction for menus and dialogs, dialog focus management, and reduced-motion preference support.

### Screenshots

#### Dashboard

![TaskFlow dashboard](docs/screenshots/Ekran%20g%C3%B6r%C3%BCnt%C3%BCs%C3%BC%202026-12-15%20171824.png)

#### Task management

![Task creation and editing form](docs/screenshots/dashboard-task-creation.png)

#### Subtasks

![Adding subtasks and tracking progress on task cards](docs/screenshots/subtasks.png)

#### Focus mode

![Pomodoro timer and sound settings](docs/screenshots/focus.png)

#### Analytics

![Task and productivity analytics](docs/screenshots/analytics.png)

#### Badges

![Badge collection and progress](docs/screenshots/badges.png)

#### Store

![Theme and cosmetics store](docs/screenshots/store.png)

### Technology stack

| Technology | Where it is used | Purpose and benefit |
|---|---|---|
| React | `src/pages/`, `src/components/` | Builds the interface from reusable components and updates interactive screens. |
| TypeScript | `src/**/*.ts`, `src/**/*.tsx` | Types task, user, and store data; helps catch type-related errors in components and utilities. |
| Vite | `vite.config.js`, `package.json` | Provides the development server and production build for a fast local workflow. |
| Tailwind CSS | TSX classes, `@tailwindcss/vite` | Styles layout and component states with utility classes for a quick, consistent UI workflow. |
| React Router | `src/App.tsx` | Provides client-side navigation between Dashboard, Tasks, Focus, Analytics, Profile, Badges, and Store. |
| Context API | `src/context/` | Shares user, language, theme, notification, and progression state with relevant components. |
| LocalStorage | `src/utils/`, context providers | Persists tasks, user data, progression, and preferences in the browser without a server. |
| Recharts | `src/pages/Analytics.tsx` | Displays analytics as interactive charts using React-compatible chart components. |
| Vitest | `src/**/*.test.*`, `npm test` | Quickly verifies utility functions, storage, and context logic. |
| Playwright | `e2e/`, `playwright.config.ts` | Runs real-browser user flows in desktop and mobile Chromium. |
| Axe (`@axe-core/playwright`) | `e2e/accessibility.spec.ts` | Scans selected pages and themes for automated accessibility violations; it does not replace a manual WCAG review. |
| ESLint | `eslint.config.js`, `npm run lint` | Runs static code quality and style checks. |
| Git and GitHub | Version history and [repository](https://github.com/Goncayvz/TaskFlow-app) | Track changes, host the code, and share the project. |

### Architecture

- **Component-based UI:** Pages, shared components, and styles are organized in `src/pages/`, `src/components/`, and `src/styles/`.
- **Shared state:** Context providers manage user, language, theme, notification, and gamification state.
- **Typed models:** `src/data/types.ts` defines task and other application data types.
- **Local data layer:** Storage operations are separated under `src/utils/`. App data is browser-specific; this version does not sync to a server.
- **Automated checks:** Vitest unit tests and Playwright end-to-end tests validate behavior at different levels.

### Migration from JavaScript to TypeScript

The project began with JavaScript and JSX and was later migrated to TypeScript and TSX. The repository history contains earlier `.jsx`/`.js` sources and the current `.tsx`/`.ts` files.

The migration aimed to improve type safety, reduce type-related errors, make data models explicit, and improve readability, maintainability, and long-term sustainability. React components define prop and state types; Context API structures type shared values; utilities type their inputs and outputs; and `src/data/types.ts` defines application models. Run `npm run typecheck` to check TypeScript types.

Current task, focus, store, theme, profile, and analytics features are implemented in TypeScript source files. This README update does not change application code or behavior.

### Setup

```bash
git clone https://github.com/Goncayvz/TaskFlow-app.git
cd TaskFlow-app
npm install
npm run dev
```

Vite serves the development app at `http://localhost:5173` by default.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm test` | Run Vitest tests. |
| `npm run test:e2e` | Run Playwright browser tests. |
| `npm run typecheck` | Run the TypeScript type check. |
| `npm run lint` | Run ESLint checks. |
| `npm run build` | Create a production build. |
| `npm run preview` | Preview the production build locally. |

### Latest recorded checks

| Check | Result |
|---|---|
| Vitest | 12 test files, 60 tests passed |
| Playwright | 70 passed, 4 skipped |
| TypeScript | `npm run typecheck` passed |
| ESLint | `npm run lint` passed |
| Production build | `npm run build` passed |

Playwright uses desktop and mobile Chromium projects. Skips are configured to avoid rerunning mobile-only menu interactions in the desktop project and a cursor trail that is disabled on touch devices in the mobile project. Test counts can change; rerun the commands for current results.

Axe scans the seven main pages across 12 themes in desktop and mobile views. Additional tests check task contrast across eight backgrounds and modal/menu flows. These automated checks do not prove full WCAG conformance. No Lighthouse score has been measured or reported for this project.

### Project structure

```text
.
├── e2e/                 # Playwright browser tests
├── docs/screenshots/    # README screenshots
├── public/              # Static images and icons
├── src/
│   ├── components/      # Reusable React components
│   ├── context/         # Context API providers
│   ├── data/            # Types and task/store data
│   ├── layouts/         # Page layouts
│   ├── pages/            # Application screens
│   ├── styles/           # Page and component styles
│   └── utils/            # Storage and utility functions
├── package.json
├── playwright.config.ts
├── vite.config.js
└── README.md
```

### Planned work

The app currently uses browser LocalStorage. Server-side persistence and cross-device sync are possible future improvements, separate from existing features.
