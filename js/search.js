// ===================================
// 検索・フィルタ機能
// ===================================

/**
 * デバイスを検索
 * @param {string} query - 検索クエリ
 * @returns {Array} 検索結果
 */
function searchDevices(query) {
  const devices = getAllDevices();
  const lowerQuery = query.toLowerCase().trim();

  if (!lowerQuery) {
    return devices;
  }

  return devices.filter(device => {
    return (
      device.name.toLowerCase().includes(lowerQuery) ||
      device.description.toLowerCase().includes(lowerQuery) ||
      device.category.toLowerCase().includes(lowerQuery)
    );
  });
}

/**
 * 複数の条件でデバイスをフィルター
 * @param {Object} filters - フィルター条件
 * @returns {Array} フィルター結果
 */
function filterDevices(filters = {}) {
  let devices = getAllDevices();

  // キーワード検索
  if (filters.query) {
    devices = searchDevices(filters.query);
  }

  // カテゴリーフィルター
  if (filters.category && filters.category !== 'all') {
    devices = devices.filter(d => d.category === filters.category);
  }

  // ステータスフィルター
  if (filters.status && filters.status !== 'all') {
    devices = devices.filter(d => d.status === filters.status);
  }

  // 価格範囲フィルター
  if (filters.minPrice !== undefined) {
    devices = devices.filter(d => d.dailyRate >= parseInt(filters.minPrice));
  }

  if (filters.maxPrice !== undefined) {
    devices = devices.filter(d => d.dailyRate <= parseInt(filters.maxPrice));
  }

  // 評価フィルター
  if (filters.minRating !== undefined) {
    devices = devices.filter(d => d.averageRating >= parseFloat(filters.minRating));
  }

  // ソート
  if (filters.sortBy) {
    devices = sortDevices(devices, filters.sortBy);
  }

  return devices;
}

/**
 * デバイスをソート
 * @param {Array} devices - デバイスリスト
 * @param {string} sortBy - ソート基準
 * @returns {Array} ソートされたデバイスリスト
 */
function sortDevices(devices, sortBy) {
  switch (sortBy) {
    case 'popularity':
      return sortDevicesByPopularity(devices);
    case 'price-asc':
      return sortDevicesByPrice(devices, 'asc');
    case 'price-desc':
      return sortDevicesByPrice(devices, 'desc');
    case 'newest':
      return sortDevicesByDate(devices);
    case 'rating':
      return sortDevicesByRating(devices);
    default:
      return devices;
  }
}

/**
 * お気に入りデバイスを取得
 * @param {string} userId - ユーザーID
 * @returns {Array} お気に入りデバイスリスト
 */
function getFavoriteDevices(userId) {
  const favorites = getFromStorage(STORAGE_KEYS.FAVORITES) || [];
  const userFavorites = favorites.find(f => f.userId === userId);

  if (!userFavorites || !userFavorites.deviceIds.length) {
    return [];
  }

  const devices = getAllDevices();
  return devices.filter(d => userFavorites.deviceIds.includes(d.id));
}

/**
 * デバイスをお気に入りに追加
 * @param {string} userId - ユーザーID
 * @param {string} deviceId - デバイスID
 * @returns {boolean} 成功/失敗
 */
function addToFavorites(userId, deviceId) {
  const favorites = getFromStorage(STORAGE_KEYS.FAVORITES) || [];
  let userFavorites = favorites.find(f => f.userId === userId);

  if (!userFavorites) {
    userFavorites = { userId, deviceIds: [] };
    favorites.push(userFavorites);
  }

  if (!userFavorites.deviceIds.includes(deviceId)) {
    userFavorites.deviceIds.push(deviceId);
    saveToStorage(STORAGE_KEYS.FAVORITES, favorites);
    return true;
  }

  return false;
}

/**
 * デバイスをお気に入りから削除
 * @param {string} userId - ユーザーID
 * @param {string} deviceId - デバイスID
 * @returns {boolean} 成功/失敗
 */
function removeFromFavorites(userId, deviceId) {
  const favorites = getFromStorage(STORAGE_KEYS.FAVORITES) || [];
  const userFavorites = favorites.find(f => f.userId === userId);

  if (userFavorites) {
    userFavorites.deviceIds = userFavorites.deviceIds.filter(id => id !== deviceId);
    saveToStorage(STORAGE_KEYS.FAVORITES, favorites);
    return true;
  }

  return false;
}

/**
 * デバイスがお気に入りかどうかをチェック
 * @param {string} userId - ユーザーID
 * @param {string} deviceId - デバイスID
 * @returns {boolean} お気に入りかどうか
 */
function isDeviceFavorited(userId, deviceId) {
  const favorites = getFromStorage(STORAGE_KEYS.FAVORITES) || [];
  const userFavorites = favorites.find(f => f.userId === userId);

  return userFavorites ? userFavorites.deviceIds.includes(deviceId) : false;
}

/**
 * お気に入りをトグル
 * @param {string} deviceId - デバイスID
 */
function toggleFavorite(deviceId) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    showAlert('お気に入りに追加するにはログインが必要です', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
    return;
  }

  const isFavorited = isDeviceFavorited(currentUser.id, deviceId);

  if (isFavorited) {
    removeFromFavorites(currentUser.id, deviceId);
    showAlert('お気に入りから削除しました', 'success');
  } else {
    addToFavorites(currentUser.id, deviceId);
    showAlert('お気に入りに追加しました', 'success');
  }

  // UIを更新
  const favoriteButton = document.querySelector(`[data-device-id="${deviceId}"] .device-card-favorite`);
  if (favoriteButton) {
    favoriteButton.classList.toggle('active');
    favoriteButton.innerHTML = isFavorited ? '🤍' : '❤️';
  }
}

/**
 * 検索フォームを初期化
 * @param {string} formId - フォームID
 * @param {Function} callback - 検索実行時のコールバック
 */
function initializeSearchForm(formId, callback) {
  const form = document.getElementById(formId);
  if (!form) return;

  const searchInput = form.querySelector('input[name="query"]');
  const categorySelect = form.querySelector('select[name="category"]');
  const statusSelect = form.querySelector('select[name="status"]');
  const minPriceInput = form.querySelector('input[name="minPrice"]');
  const maxPriceInput = form.querySelector('input[name="maxPrice"]');
  const minRatingSelect = form.querySelector('select[name="minRating"]');
  const sortBySelect = form.querySelector('select[name="sortBy"]');

  // フォーム送信イベント
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    performSearch();
  });

  // リアルタイム検索（デバウンス付き）
  if (searchInput) {
    searchInput.addEventListener('input', debounce(() => {
      performSearch();
    }, 500));
  }

  // フィルター変更イベント
  [categorySelect, statusSelect, minPriceInput, maxPriceInput, minRatingSelect, sortBySelect].forEach(element => {
    if (element) {
      element.addEventListener('change', performSearch);
    }
  });

  function performSearch() {
    const filters = {
      query: searchInput?.value || '',
      category: categorySelect?.value || 'all',
      status: statusSelect?.value || 'all',
      minPrice: minPriceInput?.value || undefined,
      maxPrice: maxPriceInput?.value || undefined,
      minRating: minRatingSelect?.value || undefined,
      sortBy: sortBySelect?.value || 'newest'
    };

    const results = filterDevices(filters);
    callback(results, filters);
  }

  // 初回検索を実行
  performSearch();
}

/**
 * カテゴリーセレクトボックスを生成
 * @param {string} selectId - セレクトボックスのID
 */
function renderCategoryOptions(selectId) {
  const select = document.getElementById(selectId);
  if (!select) return;

  const categories = getAllCategories();

  select.innerHTML = `
    <option value="all">すべて</option>
    ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
  `;
}

/**
 * 検索結果の件数を表示
 * @param {number} count - 件数
 * @param {string} containerId - 表示先のコンテナID
 */
function renderSearchResultCount(count, containerId = 'result-count') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.textContent = `${count}件のデバイスが見つかりました`;
}

/**
 * フィルターをリセット
 * @param {string} formId - フォームID
 */
function resetFilters(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.reset();
  form.dispatchEvent(new Event('submit'));
}

/**
 * URLパラメータからフィルターを取得
 * @returns {Object} フィルター情報
 */
function getFiltersFromURL() {
  const params = new URLSearchParams(window.location.search);

  return {
    query: params.get('q') || '',
    category: params.get('category') || 'all',
    status: params.get('status') || 'all',
    minPrice: params.get('minPrice') || undefined,
    maxPrice: params.get('maxPrice') || undefined,
    minRating: params.get('minRating') || undefined,
    sortBy: params.get('sort') || 'newest'
  };
}

/**
 * フィルターをURLパラメータに設定
 * @param {Object} filters - フィルター情報
 */
function setFiltersToURL(filters) {
  const params = new URLSearchParams();

  if (filters.query) params.set('q', filters.query);
  if (filters.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.minRating) params.set('minRating', filters.minRating);
  if (filters.sortBy && filters.sortBy !== 'newest') params.set('sort', filters.sortBy);

  const newURL = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
  window.history.replaceState({}, '', newURL);
}

/**
 * おすすめデバイスを取得
 * @param {number} limit - 取得件数
 * @returns {Array} おすすめデバイスリスト
 */
function getRecommendedDevices(limit = 6) {
  const devices = getAllDevices();
  const available = devices.filter(d => d.status === 'available');
  const sorted = sortDevicesByPopularity(available);
  return sorted.slice(0, limit);
}

/**
 * 新着デバイスを取得
 * @param {number} limit - 取得件数
 * @returns {Array} 新着デバイスリスト
 */
function getNewDevices(limit = 6) {
  const devices = getAllDevices();
  const sorted = sortDevicesByDate(devices);
  return sorted.slice(0, limit);
}

/**
 * 人気のカテゴリーを取得
 * @param {number} limit - 取得件数
 * @returns {Array} カテゴリーリスト（レビュー数順）
 */
function getPopularCategories(limit = 5) {
  const devices = getAllDevices();
  const categoryStats = {};

  devices.forEach(device => {
    if (!categoryStats[device.category]) {
      categoryStats[device.category] = {
        category: device.category,
        count: 0,
        totalReviews: 0
      };
    }
    categoryStats[device.category].count++;
    categoryStats[device.category].totalReviews += device.reviewCount;
  });

  return Object.values(categoryStats)
    .sort((a, b) => b.totalReviews - a.totalReviews)
    .slice(0, limit);
}
