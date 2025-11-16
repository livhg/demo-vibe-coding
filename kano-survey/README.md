# Kano Survey

基於 Kano 模型的問卷調查系統，幫助產品團隊分析使用者對產品功能的需求屬性。

## 技術棧

- **Frontend & Backend**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **UI**: Tailwind CSS + shadcn/ui
- **部署**: Vercel (前端) + Railway (資料庫)

## 功能特色

### 問卷管理
- ✅ 創建、編輯、刪除問卷
- ✅ 問卷狀態管理（草稿、進行中、已結束）
- ✅ 問卷列表一覽

### 問題管理
- ✅ 為問卷添加多個功能特性問題
- ✅ 每個問題包含功能性與非功能性問題
- ✅ 編輯與刪除問題

### 答題功能
- ✅ 公開問卷連結分享
- ✅ 逐題回答介面
- ✅ 進度追蹤
- ✅ 五種標準 Kano 回答選項

### 結果分析
- ✅ Kano 分類自動計算（M/O/A/I/R/Q）
- ✅ 各分類統計與分布視覺化
- ✅ Better-Worse 係數計算
- ✅ 詳細的結果報告

## 開始使用

### 本地開發

#### 1. 安裝依賴

```bash
npm install
```

#### 2. 設定環境變數

```bash
# 複製環境變數範本
cp .env.example .env.local

# 編輯 .env.local，設定 PostgreSQL 連線字串
# DATABASE_URL=postgresql://user:password@localhost:5432/kano_survey
```

#### 3. 初始化資料庫

```bash
# 推送 schema 到資料庫
npm run db:push
```

#### 4. 啟動開發伺服器

```bash
npm run dev
```

開啟瀏覽器訪問 [http://localhost:3000](http://localhost:3000)

### 生產環境部署

請參考 **[部署指南](./DEPLOYMENT.md)** 了解如何部署到 Vercel + Railway。

快速檢查清單：**[DEPLOY-CHECKLIST.md](./DEPLOY-CHECKLIST.md)**

## 使用流程

### 1. 創建問卷
在首頁點擊「創建新問卷」，填寫問卷標題和描述。

### 2. 添加問題
進入問卷的「管理問題」頁面，為每個產品功能特性添加問題：
- **功能特性名稱**：例如「夜間模式」
- **功能性問題**：如果有這個功能，您會覺得如何？
- **非功能性問題**：如果沒有這個功能，您會覺得如何？

### 3. 啟動問卷
編輯問卷，將狀態改為「進行中」，系統會自動生成公開填答連結。

### 4. 分享問卷
複製公開連結（`/s/[問卷ID]`）分享給填答者。

### 5. 查看結果
在「查看結果」頁面可以看到：
- 每個功能的 Kano 分類分布
- Better 係數（滿意度指標）
- Worse 係數（不滿意度指標）
- 主要分類判定

## Kano 分類說明

| 分類 | 名稱 | 說明 |
|------|------|------|
| **M** | Must-be（基本需求） | 必須具備的功能，沒有會非常不滿意 |
| **O** | One-dimensional（期望需求） | 越好越滿意的功能 |
| **A** | Attractive（魅力需求） | 有了會很滿意，沒有也不會不滿意 |
| **I** | Indifferent（無差異需求） | 有沒有都無所謂 |
| **R** | Reverse（反向需求） | 有了反而會不滿意 |
| **Q** | Questionable（有疑問） | 答案可能有矛盾或需要進一步確認 |

## 可用腳本

```bash
# 開發伺服器
npm run dev

# 建置生產版本
npm run build

# 啟動生產伺服器
npm start

# 程式碼檢查
npm run lint

# 生成資料庫遷移
npm run db:generate

# 推送 schema 到資料庫
npm run db:push

# 開啟 Drizzle Studio（資料庫視覺化工具）
npm run db:studio
```

## 專案結構

```
kano-survey/
├── src/
│   ├── app/                    # Next.js App Router 頁面
│   │   ├── api/               # API Routes
│   │   ├── surveys/           # 問卷相關頁面
│   │   ├── s/                 # 公開答題頁面
│   │   └── page.tsx           # 首頁
│   ├── components/            # React 組件
│   │   └── ui/                # shadcn/ui 組件
│   ├── db/                    # 資料庫相關
│   │   ├── schema.ts          # 資料庫 schema (PostgreSQL)
│   │   └── index.ts           # 資料庫連接
│   └── lib/                   # 工具函數
│       ├── kano.ts            # Kano 計算邏輯
│       └── utils.ts           # 其他工具
├── drizzle/                   # 資料庫 migrations
├── drizzle.config.ts          # Drizzle 配置
├── .env.example               # 環境變數範本
├── DEPLOYMENT.md              # 部署指南
├── DEPLOY-CHECKLIST.md        # 部署檢查清單
└── package.json
```

## License

MIT
