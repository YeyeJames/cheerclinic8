
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// 建立簡單的錯誤監聽，如果渲染失敗則顯示文字
window.onerror = function(message, source, lineno, colno, error) {
  const root = document.getElementById('root');
  if (root && root.innerHTML === "") {
    root.innerHTML = `<div style="padding: 20px; color: red; font-family: sans-serif;">
      <h2>系統啟動失敗 (Runtime Error)</h2>
      <p>${message}</p>
      <small>請檢查瀏覽器主控台 (Console) 以取得詳細資訊。</small>
    </div>`;
  }
};

const root = ReactDOM.createRoot(rootElement);
try {
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} catch (err) {
  console.error("Rendering error:", err);
}
