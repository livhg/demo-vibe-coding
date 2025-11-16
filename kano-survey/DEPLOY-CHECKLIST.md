# 部署檢查清單 ✅

## 準備階段

- [ ] 已安裝所有依賴套件 (`npm install`)
- [ ] 已建立 Railway 帳號
- [ ] 已建立 Vercel 帳號
- [ ] 程式碼已推送到 GitHub

## Railway 設定

- [ ] 在 Railway 建立新專案
- [ ] 選擇並建立 PostgreSQL 資料庫
- [ ] 複製 PostgreSQL 連線字串（DATABASE_URL）
- [ ] 在本地設定 `.env.local` 檔案
- [ ] 執行 `npm run db:generate` 生成 migration
- [ ] 執行 `npm run db:push` 推送 schema 到資料庫
- [ ] 在 Railway Data 分頁確認資料表已建立

## Vercel 設定

- [ ] 在 Vercel 匯入 GitHub repository
- [ ] 設定 Root Directory 為 `kano-survey`（如果適用）
- [ ] 新增環境變數 `DATABASE_URL`
- [ ] 確認環境變數在 Production、Preview、Development 都有設定
- [ ] 點擊 Deploy 開始部署
- [ ] 等待建置完成

## 驗證

- [ ] Vercel 部署成功（綠色勾勾）
- [ ] 可以開啟應用程式 URL
- [ ] 可以建立新問卷
- [ ] 資料有儲存到 Railway 資料庫
- [ ] 在 Railway Data 分頁看到新增的資料

## 進階設定（選用）

- [ ] 設定自訂網域
- [ ] 啟用 Railway 資料庫備份
- [ ] 設定 Vercel 監控
- [ ] 新增 CI/CD 測試流程

## 本地開發環境

- [ ] 複製 `.env.example` 到 `.env.local`
- [ ] 在 `.env.local` 設定 Railway DATABASE_URL
- [ ] 執行 `npm run dev` 確認本地運行正常
- [ ] 測試資料庫連線

---

## 快速指令參考

```bash
# 安裝依賴
npm install

# 本地開發
npm run dev

# 生成 migration
npm run db:generate

# 推送 schema 到資料庫
npm run db:push

# 建置專案
npm run build

# 啟動生產環境
npm start
```

---

## 需要協助？

參考詳細說明：[DEPLOYMENT.md](./DEPLOYMENT.md)
