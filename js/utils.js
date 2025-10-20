// ===================================
// ユーティリティ関数
// ===================================

/**
 * 日付を相対的な表記に変換（例: "2日前"）
 * @param {string|Date} dateString - 変換する日付
 * @returns {string} 相対的な日付表記
 */
function getRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) {
    return `${diffInSeconds}秒前`;
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}分前`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}時間前`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays}日前`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths}ヶ月前`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears}年前`;
}

/**
 * 日付を指定フォーマットに変換
 * @param {string|Date} dateString - 変換する日付
 * @param {string} format - フォーマット形式（デフォルト: 'YYYY-MM-DD'）
 * @returns {string} フォーマットされた日付
 */
function formatDate(dateString, format = 'YYYY-MM-DD') {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes);
}

/**
 * 価格をフォーマット（カンマ区切り + 円記号）
 * @param {number} price - 価格
 * @returns {string} フォーマットされた価格
 */
function formatPrice(price) {
  return `¥${price.toLocaleString('ja-JP')}`;
}

/**
 * 星評価のHTMLを生成
 * @param {number} rating - 評価（0-5）
 * @param {boolean} interactive - クリック可能かどうか
 * @returns {string} 星評価のHTML
 */
function generateStarRating(rating, interactive = false) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  let starsHTML = '<div class="rating-stars">';

  // 満点の星
  for (let i = 0; i < fullStars; i++) {
    starsHTML += `<span class="star filled ${interactive ? 'interactive' : ''}" data-rating="${i + 1}">★</span>`;
  }

  // 半分の星
  if (hasHalfStar) {
    starsHTML += `<span class="star filled ${interactive ? 'interactive' : ''}" data-rating="${fullStars + 1}">☆</span>`;
  }

  // 空の星
  for (let i = 0; i < emptyStars; i++) {
    starsHTML += `<span class="star ${interactive ? 'interactive' : ''}" data-rating="${fullStars + (hasHalfStar ? 1 : 0) + i + 1}">☆</span>`;
  }

  starsHTML += '</div>';
  return starsHTML;
}

/**
 * ユニークIDを生成
 * @param {string} prefix - プレフィックス
 * @returns {string} ユニークID
 */
function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * メールアドレスのバリデーション
 * @param {string} email - メールアドレス
 * @returns {boolean} 有効かどうか
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * パスワードのバリデーション（8文字以上）
 * @param {string} password - パスワード
 * @returns {boolean} 有効かどうか
 */
function validatePassword(password) {
  return password.length >= 8;
}

/**
 * 電話番号のバリデーション
 * @param {string} phone - 電話番号
 * @returns {boolean} 有効かどうか
 */
function validatePhone(phone) {
  const re = /^[0-9]{10,11}$/;
  return re.test(phone.replace(/[^0-9]/g, ''));
}

/**
 * 文字列を指定文字数で切り詰め
 * @param {string} text - 対象文字列
 * @param {number} maxLength - 最大文字数
 * @returns {string} 切り詰められた文字列
 */
function truncateText(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * HTMLエスケープ処理
 * @param {string} text - エスケープする文字列
 * @returns {string} エスケープされた文字列
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * クエリパラメータを取得
 * @param {string} param - パラメータ名
 * @returns {string|null} パラメータ値
 */
function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

/**
 * クエリパラメータを設定
 * @param {string} param - パラメータ名
 * @param {string} value - パラメータ値
 */
function setQueryParam(param, value) {
  const url = new URL(window.location);
  url.searchParams.set(param, value);
  window.history.pushState({}, '', url);
}

/**
 * アラートメッセージを表示
 * @param {string} message - メッセージ
 * @param {string} type - タイプ（success, error, warning, info）
 * @param {number} duration - 表示時間（ミリ秒）
 */
function showAlert(message, type = 'info', duration = 3000) {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type}`;
  alertDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    min-width: 300px;
    animation: slideIn 0.3s ease-out;
  `;

  alertDiv.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px;">
      <span>${getAlertIcon(type)}</span>
      <span>${escapeHtml(message)}</span>
    </div>
  `;

  document.body.appendChild(alertDiv);

  setTimeout(() => {
    alertDiv.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      document.body.removeChild(alertDiv);
    }, 300);
  }, duration);
}

/**
 * アラートアイコンを取得
 * @param {string} type - アラートタイプ
 * @returns {string} アイコンHTML
 */
function getAlertIcon(type) {
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  };
  return icons[type] || icons.info;
}

/**
 * ローディングオーバーレイを表示
 */
function showLoading() {
  const loadingDiv = document.createElement('div');
  loadingDiv.id = 'loading-overlay';
  loadingDiv.className = 'loading-overlay';
  loadingDiv.innerHTML = '<div class="loading"></div>';
  document.body.appendChild(loadingDiv);
}

/**
 * ローディングオーバーレイを非表示
 */
function hideLoading() {
  const loadingDiv = document.getElementById('loading-overlay');
  if (loadingDiv) {
    document.body.removeChild(loadingDiv);
  }
}

/**
 * 確認ダイアログを表示
 * @param {string} message - メッセージ
 * @returns {boolean} ユーザーの選択
 */
function confirm(message) {
  return window.confirm(message);
}

/**
 * デバウンス関数（連続実行を防ぐ）
 * @param {Function} func - 実行する関数
 * @param {number} delay - 遅延時間（ミリ秒）
 * @returns {Function} デバウンスされた関数
 */
function debounce(func, delay = 300) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * スロットル関数（実行頻度を制限）
 * @param {Function} func - 実行する関数
 * @param {number} limit - 制限時間（ミリ秒）
 * @returns {Function} スロットルされた関数
 */
function throttle(func, limit = 300) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * 配列をシャッフル
 * @param {Array} array - 対象配列
 * @returns {Array} シャッフルされた配列
 */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * 配列から重複を削除
 * @param {Array} array - 対象配列
 * @returns {Array} 重複が削除された配列
 */
function uniqueArray(array) {
  return [...new Set(array)];
}

/**
 * 深いオブジェクトのコピー
 * @param {Object} obj - コピーするオブジェクト
 * @returns {Object} コピーされたオブジェクト
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * ステータスに応じたバッジHTMLを生成
 * @param {string} status - ステータス（available, rented, maintenance）
 * @returns {string} バッジHTML
 */
function getStatusBadge(status) {
  const badges = {
    available: '<span class="status-badge status-available">貸出可能</span>',
    rented: '<span class="status-badge status-rented">貸出中</span>',
    maintenance: '<span class="status-badge status-maintenance">メンテナンス中</span>'
  };
  return badges[status] || '';
}

/**
 * カテゴリーに応じたアイコンを取得
 * @param {string} category - カテゴリー名
 * @returns {string} アイコン文字
 */
function getCategoryIcon(category) {
  const icons = {
    'ヘッドホン': '🎧',
    'スマートウォッチ': '⌚',
    'カメラ': '📷',
    'タブレット': '📱',
    'VRゴーグル': '🥽',
    'ゲーム機': '🎮',
    'ドローン': '🚁',
    'その他': '📦'
  };
  return icons[category] || '📦';
}

/**
 * ページネーション情報を生成
 * @param {number} totalItems - 総アイテム数
 * @param {number} currentPage - 現在のページ
 * @param {number} itemsPerPage - 1ページあたりのアイテム数
 * @returns {Object} ページネーション情報
 */
function getPagination(totalItems, currentPage, itemsPerPage) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);

  return {
    totalPages,
    currentPage,
    startIndex,
    endIndex,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1
  };
}

/**
 * 配列をページングして返す
 * @param {Array} array - 対象配列
 * @param {number} page - ページ番号
 * @param {number} perPage - 1ページあたりのアイテム数
 * @returns {Array} ページングされた配列
 */
function paginateArray(array, page, perPage) {
  const startIndex = (page - 1) * perPage;
  return array.slice(startIndex, startIndex + perPage);
}

/**
 * スクロール位置をスムーズに移動
 * @param {string} elementId - 移動先要素のID
 */
function scrollToElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/**
 * モバイルデバイスかどうかを判定
 * @returns {boolean} モバイルデバイスかどうか
 */
function isMobileDevice() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

/**
 * 画像をプリロード
 * @param {string|Array} urls - 画像URL（単一または配列）
 * @returns {Promise} プリロード完了Promise
 */
function preloadImages(urls) {
  const urlArray = Array.isArray(urls) ? urls : [urls];
  const promises = urlArray.map(url => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(url);
      img.onerror = () => reject(url);
      img.src = url;
    });
  });
  return Promise.all(promises);
}

// アニメーション用のCSS追加
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
