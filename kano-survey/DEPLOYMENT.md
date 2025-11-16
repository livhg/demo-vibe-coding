# 部署指南：Vercel + Railway

本指南將協助你使用 Vercel（前端）和 Railway（資料庫）部署 Kano Survey 應用程式。

## 架構說明

- **Vercel**: 託管 Next.js 應用程式
- **Railway**: 託管 PostgreSQL 資料庫

## 前置準備

1. [Railway](https://railway.app/) 帳號
2. [Vercel](https://vercel.com/) 帳號
3. Git repository（建議使用 GitHub）

---

## 步驟 1: 在 Railway 建立 PostgreSQL 資料庫

### 1.1 建立新專案

1. 前往 [Railway Dashboard](https://railway.app/dashboard)
2. 點擊 "New Project"
3. 選擇 "Provision PostgreSQL"
4. 等待資料庫建立完成

### 1.2 取得資料庫連線字串

1. 點擊你建立的 PostgreSQL 資料庫
2. 切換到 "Connect" 分頁
3. 複製 "Postgres Connection URL"（格式如：`postgresql://user:password@host:port/database`）
4. 儲存這個連線字串，稍後會用到

### 1.3 執行資料庫遷移（Migration）

在本地執行以下指令：

```bash
# 設定環境變數
export DATABASE_URL="你的 Railway PostgreSQL 連線字串"

# 或者更新 .env.local 檔案
echo "DATABASE_URL=你的 Railway PostgreSQL 連線字串" > .env.local

# 生成 migration 檔案
npm run db:generate

# 將 schema 推送到資料庫
npm run db:push
```

---

## 步驟 2: 準備 Git Repository

### 2.1 確認檔案

確保以下檔案已正確設定：

```bash
# 檢查 .gitignore 是否包含敏感檔案
cat .gitignore  # 應包含 .env*

# 確認 .env.example 存在（作為範本）
cat .env.example
```

### 2.2 提交程式碼

```bash
# 如果還沒有 git repository
git init
git add .
git commit -m "Initial commit: Kano Survey with PostgreSQL"

# 推送到 GitHub（替換成你的 repository URL）
git remote add origin https://github.com/你的帳號/你的repo名稱.git
git branch -M main
git push -u origin main
```

---

## 步驟 3: 在 Vercel 部署應用程式

### 3.1 匯入專案

1. 前往 [Vercel Dashboard](https://vercel.com/dashboard)
2. 點擊 "Add New..." → "Project"
3. 選擇你的 Git repository
4. 點擊 "Import"

### 3.2 設定專案

#### Root Directory
如果你的專案在子目錄（如 `kano-survey`）：
- 點擊 "Edit" 在 Root Directory 旁邊
- 輸入：`kano-survey`

#### Framework Preset
- 應自動偵測為 "Next.js"

### 3.3 設定環境變數

在 "Environment Variables" 區域：

| Name | Value |
|------|-------|
| `DATABASE_URL` | 你的 Railway PostgreSQL 連線字串 |

**重要提醒**：
- 確保這個環境變數在所有環境（Production, Preview, Development）都有設定
- 勾選所有三個選項

### 3.4 部署

1. 點擊 "Deploy"
2. 等待建置完成（約 1-3 分鐘）
3. 建置成功後，點擊 "Visit" 查看你的應用程式

---

## 步驟 4: 驗證部署

### 4.1 測試應用程式

1. 開啟 Vercel 提供的 URL
2. 嘗試建立新問卷
3. 確認資料有正確儲存到 Railway 資料庫

### 4.2 檢查資料庫

在 Railway：
1. 點擊 PostgreSQL 資料庫
2. 切換到 "Data" 分頁
3. 確認有看到資料表：`surveys`, `questions`, `responses`, `answers`

---

## 常見問題排除

### 問題 1: Vercel 建置失敗

**錯誤訊息**: `DATABASE_URL is not defined`

**解決方法**:
1. 前往 Vercel 專案設定
2. Settings → Environment Variables
3. 確認 `DATABASE_URL` 已正確設定
4. 重新部署：Deployments → 最新部署 → "Redeploy"

### 問題 2: 資料庫連線錯誤

**錯誤訊息**: `Connection timeout` 或 `ECONNREFUSED`

**解決方法**:
1. 確認 Railway PostgreSQL 服務正在運行
2. 檢查連線字串格式是否正確
3. 確認防火牆沒有阻擋連線

### 問題 3: Schema 不同步

**錯誤訊息**: `relation "surveys" does not exist`

**解決方法**:
```bash
# 重新執行 migration
npm run db:push
```

---

## 更新部署

### 更新程式碼

每次推送程式碼到 main branch，Vercel 會自動重新部署：

```bash
git add .
git commit -m "更新功能"
git push
```

### 更新資料庫 Schema

如果修改了 schema：

```bash
# 1. 更新 src/db/schema.ts
# 2. 生成新的 migration
npm run db:generate

# 3. 推送到資料庫
npm run db:push

# 4. 提交程式碼
git add .
git commit -m "更新資料庫 schema"
git push
```

---

## 成本估算

- **Railway**:
  - 免費方案：每月 $5 額度
  - PostgreSQL 約 $5-10/月（依使用量）

- **Vercel**:
  - Hobby 方案：免費
  - 包含 100GB 頻寬

---

## 安全性建議

1. **不要提交 .env 檔案**
   - 已在 .gitignore 中設定

2. **定期更新依賴套件**
   ```bash
   npm audit
   npm update
   ```

3. **啟用 Railway 備份**
   - 在 Railway PostgreSQL 設定中啟用自動備份

4. **設定自訂網域（選用）**
   - Vercel: Settings → Domains
   - 新增你的網域並設定 DNS

---

## 監控與日誌

### Vercel
- Deployments → 選擇部署 → "Runtime Logs"
- 查看應用程式執行日誌

### Railway
- PostgreSQL → "Metrics"
- 查看資料庫使用量和效能

---

## 本地開發

保持本地開發環境：

```bash
# 1. 複製 .env.example 到 .env.local
cp .env.example .env.local

# 2. 更新 DATABASE_URL（使用 Railway URL 或本地 PostgreSQL）
# 編輯 .env.local

# 3. 安裝依賴
npm install

# 4. 執行開發伺服器
npm run dev
```

---

## 支援

如有問題，請參考：
- [Next.js 文件](https://nextjs.org/docs)
- [Vercel 文件](https://vercel.com/docs)
- [Railway 文件](https://docs.railway.app/)
- [Drizzle ORM 文件](https://orm.drizzle.team/)
