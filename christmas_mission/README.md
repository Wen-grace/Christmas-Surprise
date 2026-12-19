# Operation Christmas · 2026

一個可離線預覽、可部署到 GitHub Pages 的聖誕互動解謎網站。

## 先做這三件事

1. 用 VS Code 開啟資料夾。
2. 編輯 `js/config.js`：
   - 將 `MEMORY_QUESTIONS` 的五題換成你們真實的共同回憶／個人資訊。
   - 每題 `answer` 使用選項索引：A=0、B=1、C=2、D=3。
   - 修改 `ACCESS_CODE`，設定你們之間有意義的通關密語。
   - 修改 `FINAL_LETTER` 和 `PHYSICAL_GIFT_TEXT`，填入你的祝福及實體禮物提示。
3. 雙擊 `index.html` 即可在瀏覽器預覽。也可使用 VS Code Live Server。

## 專案結構

- `index.html`：頁面結構
- `css/style.css`：視覺樣式、動畫、手機版排版
- `js/config.js`：所有可個人化內容
- `js/main.js`：關卡、答題、音效、聖誕樹動畫

## 發佈到 GitHub Pages

1. 在 GitHub 建立一個新的 repository。
2. 將此資料夾內的檔案上傳到 repository 根目錄。
3. 進入 Settings → Pages。
4. 在 Build and deployment 選擇 Deploy from a branch。
5. Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
6. 等待部署完成，將 GitHub Pages 網址傳給對方。

## 注意事項

- 網站不會上傳或儲存對方的作答紀錄。
- 通關密碼寫在前端 `js/config.js`，只能作為遊戲機制，不能視為真正的安全驗證。
- Google Fonts 需要網路連線；若希望完全離線，請移除 HTML 中的 Google Fonts 載入並使用系統字體。
- 建議在手機與電腦都測試一次，再分享網址。
