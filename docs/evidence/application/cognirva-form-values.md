# Cognirva 專案成就表單填寫建議

表單語言：Traditional Chinese
專案：Cognirva by Crafyne
表單截圖日期：2026-11-30

## 直接填入

| 欄位 | 建議值 |
|---|---|
| 專案名稱* | `Cognirva` |
| 專案連結 | `https://cognirva-site.crafyne.com` |
| 開始時間 | `2026/11/26` |
| 結束時間 | 留空 |
| 仍在進行 | 開啟 |
| 附件類型 | 上傳圖片或影片 |

## 專案說明（長版）

Cognirva 是 Crafyne 打造的私有企業知識工作台，讓大型企業在自己的基礎設施內部署可追溯的 AI 問答、文件搜尋與知識管理。每個回答都附上來源頁面、引用與存取權限檢查，避免敏感知識跨角色外洩。

主要成果：完成 Onyx FOSS 的企業邊界清理與 Cognirva 品牌化；建立 Signal 官網、產品文件，以及 9 頁 self-host 部署指南，涵蓋 Docker Compose、設定、OIDC/SAML、備份還原、Kubernetes、安全加固與故障排除。網站已部署到 Cloudflare Workers，並通過 39 個單元測試、13 個 Playwright 流程，以及 29 條桌面與 24 條行動版路由的無障礙檢查。

目前進入企業 pilot 階段，持續驗證 Kubernetes、air-gapped 部署與完整還原流程。

## 專案說明（短版）

Cognirva 是 Crafyne 的私有企業知識工作台，讓大型企業自架可追溯的 AI 問答與文件搜尋，每個回答都附來源、引用與存取權限檢查。已完成 Onyx FOSS 邊界清理與品牌化、Signal 官網、9 頁 self-host 文件、Cloudflare Workers 部署；通過 39 個單元測試、13 個 Playwright 流程，以及 29 條桌面與 24 條行動版路由的無障礙檢查。目前進行企業 pilot，持續驗證 Kubernetes、air-gapped 與完整還原。

## 附件建議

如果表單只能上傳一張圖片，使用：

`docs/evidence/application/cognirva-00-overview.png`

這是 2x2 專案總覽，包含官網、self-host 文件、Docker Compose 安裝指南與工作區。

如果表單可以上傳多張，建議依序：

1. `cognirva-01-home.png`：Signal 官網與知識追溯
2. `cognirva-02-self-host.png`：企業自架文件
3. `cognirva-03-docker-compose.png`：Docker Compose 安裝指南
4. `cognirva-04-workspace.png`：工作區（深色、英文介面）、引用與存取檢查

所有圖片都在 `docs/evidence/application/`。

工作區現在預設為深色主題與英文介面；ID 與繁中介面仍可從 Language 切換，選擇會保存在瀏覽器。切換後重新載入仍會保留。

## 填寫注意

表單範例提到「上線後會員成長 200%」，但這個專案沒有可公開驗證的會員成長或營收數字。請不要填入未經證實的成長率。上面的內容改用已驗證的交付項目與測試數據：

- 9 頁 self-host 文件
- 39 個單元測試
- 13 個 Playwright 流程
- 29 條桌面與 24 條行動版路由的無障礙檢查
- Cloudflare Workers 正式部署
- Docker Compose 與 Kubernetes 部署設計

這樣可以呈現具體成果，又不會捏造數字。
