# WanderNote 旅遊隨身手冊

輕鬆旅遊手帳風格的多國家旅遊查詢平台，專為手機旅途中快速查閱與旅伴分享設計，並支援 PWA 加入手機主畫面與離線快取。

## 功能特色

- **多國家擴充架構**：每個國家／旅程獨立資料夾與動態配色主題（印尼峇里島、日本和風、泰國暖陽等），新增旅程零痛點。
- **完整旅途模組**：每日行程時間軸、航班與住宿（一鍵 Google Maps／複製地址／WhatsApp 聯絡）、入境簽證三步驟、在地注意事項、探索美食景點、個人化互動行李清單（`localStorage` 獨立紀錄）。
- **夥伴通行碼加密保護**：機票訂位碼、機票號碼、住宿預訂編號、Klook 憑證與費用拆帳明細皆以 **PBKDF2 + AES-256-GCM** 加密保存於 `sensitive.enc.json`，公開部署於 GitHub Pages 不暴露明文個資。

## 本機開發

```bash
npm install
npm run dev
```

## 測試與建置（TDD 開發規範）

本專案採用 **TDD（Test-Driven Development）** 流程：任何新功能、Bug 修正或新增旅程地點，皆須先撰寫失敗測試（Red）➔ 實作或修正（Green）➔ 重構與確認全站測試通過（Refactor）。

```bash
npm test              # 執行所有單元測試與頁面互動測試
npm run test:watch    # TDD 開發監看模式
npm run test:coverage # 產出 V8 測試覆蓋率報告
npm run check:maps    # 線上驗證所有直達 Google Maps 連結有效性
npm run build         # TypeScript 檢查與正式版 PWA 建置
```

## 版本號定義規範（Semantic Versioning）

本專案採用三碼版本號 `MAJOR.MINOR.PATCH`（定義於 `package.json`，每次進版同步更新 `src/data/releaseNotes.json`）：

- **第一碼（Major：`X.0.0`）**：大版本更新，例如新增新的旅遊行程（如北海道、泰國等）。
- **第二碼（Minor：`1.X.0`）**：新功能（Feature）或行程內容更新。
- **第三碼（Patch：`1.3.X`）**：問題修正（Fix issue）或程式重構（Refactor）。

更新版號指令（會同步更新 `package.json` 與 `package-lock.json`）：

```bash
npm version patch --no-git-tag-version # Fix issue / Refactor (x.y.Z)
npm version minor --no-git-tag-version # Feature / 內容更新 (x.Y.0)
npm version major --no-git-tag-version # 大版本 / 新增旅程 (X.0.0)
```

## 如何新增下一趟旅程（例如日本、泰國）

1. 在 `src/data/trips/<trip-id>/` 新增 `public.ts`（參考 `src/data/trips/bali-2026/public.ts` 與 `src/types/trip.ts`）。
2. 若有敏感訂位與拆帳資料，在同目錄建立 `sensitive.plain.json`（已被 `.gitignore` 忽略，不會提交到 Git），執行：
   ```bash
   npm run encrypt:trip -- <trip-id> <你的夥伴通行碼>
   ```
   完成後即可刪除 `sensitive.plain.json`，僅保留產出的 `sensitive.enc.json`。
3. 在 `src/data/trips/index.ts` 註冊新旅程與指定主題（`theme: 'japan' | 'thailand' | 'bali'`），推送到 `main` 即自動部署至 GitHub Pages。
