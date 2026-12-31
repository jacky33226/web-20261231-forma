# Forma · 設計學院

07 線上學習平台 · [探索課程](https://jacky33226.github.io/web-20261231-forma/) · [色彩搭配的黃金比例](https://jacky33226.github.io/web-20261231-forma/#course/1) · [課程管理](https://jacky33226.github.io/web-20261231-forma/#studio)

## 從第一課到證書

1. 以繁中、英文或日文搜尋六門設計短課，依主題篩選。按卡片上的書籤加入收藏。
2. 選一堂課並開始學習。先看約十二秒的無聲動畫搭配文字講解，再完成實作練習。可自行儲存筆記，按「完成單元並繼續」也會一併儲存。進度依兩個單元及測驗通過計算，未送出的輸入請在重整前儲存。
   若其他分頁先儲存筆記，可按「比對最新版」查看兩份內容，複製要保留的文字，再決定保留草稿或使用最新版。只有儲存或完成單元才會更新筆記。
3. 測驗全部作答後送出，可查看最近一次各題正誤。答對至少三分之二就取得證書，可再練習。首次通過的日期及編號會保留。從「我的學習」重開，列印、存成 PDF 或下載 SVG。
4. 在「課程管理」建立文字教材、練習與一題是非題。儲存草稿後發布，在有人加入以前仍能編輯。編輯後需再發布。內建課程可下架和重新發布。下架不影響已加入的學員。

## 範圍

單一示範學員，作者及學員共用本機資料，不含帳號、付款、雲端教室及正式資格認證。IndexedDB 儲存課程、筆記、進度及測驗，語言偏好使用 localStorage。清除網站資料會清除紀錄。自訂內容保留輸入原文。請以虛構內容測試。需要 HTTPS 或 localhost。部分本機伺服器不支援影片分段讀取，會影響拖曳定位。未以 Safari、實體手機、螢幕閱讀器或實體印表機驗證。

色票扇、各課程封面及標記為原創 SVG。六段影片由 Canvas 繪製並編碼為 MP4，無音樂與旁白。介面圖示為 [Lucide](https://lucide.dev/) 0.468.0，附 [授權](LICENSE-icons.txt)。

## 本機與測試

無須建置。在專案根目錄啟動靜態伺服器，並以 Chrome 開啟 http://127.0.0.1:49771/ 。以下測試需 Node.js 20+、Google Chrome 及暫存的測試套件。設定 SCREENSHOTS 可指定截圖目錄。

```sh
python3 -m http.server 49771 --bind 127.0.0.1
# 在另一個終端機執行
deps=$(mktemp -d)
npm install --prefix "$deps" playwright axe-core
export NODE_PATH="$deps/node_modules"
node tests/flow.cjs
node tests/flow.cjs https://jacky33226.github.io/web-20261231-forma/
```

測試涵蓋三語 × 五種寬度、瀏覽器故障重試、課程編輯發布及下架、跨頁筆記衝突、六段影片解碼與定位、收藏、進度續讀、重考、證書 SVG、列印 PDF、無效網址及 axe 抽測。

## 選題依據

2026-12-31 依台北時間查閱 Freelancer 三個委託頁面，選題按既定順序，功能參考委託中的實際操作需求。

- [線上課程市集 #39921243](https://www.freelancer.com/projects/web-development/build-online-course-marketplace-lms) 有 261 份提案。講師可發課，學員要能找到課程、查看教材、成績、進度和證書。
- [活動票務 #40847105](https://www.fi.freelancer.com/projects/full-stack-development/event-ticketing-website-build) 有 316 份提案。主辦端建場次，參加者選座，入口驗證每張票的 QR Code。
- [房地產物件網站 #40829016](https://www.freelancer.com/projects/web-design/Real-Estate-Listing-Website-Design) 有 186 份提案。重視租買搜尋、價格條件、地圖與清單切換。

數字是查詢時單一委託收到的提案數，三案發案時間和範圍不同。這些樣本可幫助選擇要實作的流程，不能代表整體發案量或全球需求排名。
