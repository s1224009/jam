// 部署設定：GAS 網頁應用程式的 /exec 網址貼在這裡。留空時會使用 data/content.json 的內建資料，AI 也會改用本機台詞。
export const CONFIG = {
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycbznJfuDigdyqcBfzMaxYXxjaDHYXslE1keZSkAT5LUHWDPZ9ofxYpCOh-rzMe7CXejjkA/exec',
  // 讀取 GAS 內容的最長等待時間（毫秒），超過就改用快取或內建資料
  FETCH_TIMEOUT_MS: 9000,
  // AI（故事館判定、解籤）最長等待時間
  AI_TIMEOUT_MS: 12000,
  // 宇宙特吉保底：累計第幾抽必出（之後每 N 抽再保底一次）
  ORACLE_PITY: 7,
  ORACLE_SPECIAL_RATE: 0.08,
  BUILD_LABEL: 'Build v7.3-pearl',
};
