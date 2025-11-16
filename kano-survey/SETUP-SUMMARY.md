# 部署準備工作總結 ✅

## 已完成的工作

### 1. 資料庫遷移 ✅

已將專案從 **SQLite** 遷移到 **PostgreSQL**：

- ✅ 更新 schema（`src/db/schema.ts`）使用 PostgreSQL 語法
- ✅ 更新資料庫連接（`src/db/index.ts`）使用 `pg` 驅動
- ✅ 更新 Drizzle 設定（`drizzle.config.ts`）
- ✅ 安裝 PostgreSQL 相關套件（`pg`, `@types/pg`）
- ✅ 移除 SQLite 相關套件（`better-sqlite3`）
- ✅ 生成 PostgreSQL migration 檔案（`drizzle/0000_spicy_leo.sql`）

### 2. 環境變數設定 ✅

- ✅ 建立 `.env.example` 作為範本
- ✅ 建立 `.env.local` 供本地開發使用
- ✅ 確認 `.gitignore` 已包含 `.env*` 防止洩漏

### 3. 文檔建立 ✅

- ✅ **DEPLOYMENT.md**: 詳細的部署指南
- ✅ **DEPLOY-CHECKLIST.md**: 快速檢查清單
- ✅ **README.md**: 更新技術棧和部署資訊
- ✅ **SETUP-SUMMARY.md**: 本檔案（總結說明）

---

## 接下來你需要做的事

### 第一步：在 Railway 建立 PostgreSQL 資料庫

1. 前往 [Railway](https://railway.app/)
2. 建立新專案
3. 選擇 "Provision PostgreSQL"
4. 複製 Database URL（格式：`postgresql://...`）

### 第二步：本地測試（選用但建議）

```bash
# 1. 更新 .env.local
echo "DATABASE_URL=你的Railway資料庫URL" > .env.local

# 2. 推送 schema 到資料庫
npm run db:push

# 3. 啟動開發伺服器測試
npm run dev

# 4. 開啟 http://localhost:3000 測試
```

### 第三步：準備 Git Repository

```bash
# 如果還沒有 git repository
git init
git add .
git commit -m "feat: 準備部署到 Vercel + Railway"

# 推送到 GitHub
git remote add origin https://github.com/你的帳號/你的repo.git
git branch -M main
git push -u origin main
```

### 第四步：在 Vercel 部署

1. 前往 [Vercel](https://vercel.com/)
2. 匯入你的 GitHub repository
3. 設定 Root Directory 為 `kano-survey`（如果適用）
4. 新增環境變數：
   - `DATABASE_URL` = 你的 Railway 資料庫 URL
5. 點擊 Deploy

### 第五步：驗證部署

- [ ] 開啟 Vercel 提供的 URL
- [ ] 測試建立問卷
- [ ] 確認資料有儲存到 Railway

---

## 重要檔案說明

| 檔案 | 用途 |
|------|------|
| `.env.example` | 環境變數範本（可提交到 git） |
| `.env.local` | 本地開發環境變數（不要提交） |
| `drizzle/0000_spicy_leo.sql` | PostgreSQL migration（建議提交） |
| `DEPLOYMENT.md` | 完整部署指南 |
| `DEPLOY-CHECKLIST.md` | 快速檢查清單 |

---

## 快速指令參考

```bash
# 開發
npm run dev                 # 啟動開發伺服器
npm run db:studio          # 開啟資料庫視覺化工具

# 部署
npm run build              # 建置專案
npm run db:generate        # 生成新的 migration
npm run db:push            # 推送 schema 到資料庫

# Git
git add .
git commit -m "message"
git push
```

---

## 需要協助？

- 📖 **完整部署指南**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- ✅ **檢查清單**: [DEPLOY-CHECKLIST.md](./DEPLOY-CHECKLIST.md)
- 📝 **專案說明**: [README.md](./README.md)

---

## 支援的環境變數

目前專案只需要一個環境變數：

| 變數名稱 | 說明 | 範例 |
|---------|------|------|
| `DATABASE_URL` | PostgreSQL 連線字串 | `postgresql://user:pass@host:5432/db` |

在 Vercel 設定時，記得勾選所有環境（Production, Preview, Development）。

---

祝部署順利！🚀
