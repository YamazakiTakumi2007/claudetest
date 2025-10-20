// ===================================
// デバイス管理機能
// ===================================

/**
 * すべてのデバイスを取得
 * @returns {Array} デバイスリスト
 */
function getAllDevices() {
  return getFromStorage(STORAGE_KEYS.DEVICES) || [];
}

/**
 * デバイスIDからデバイス情報を取得
 * @param {string} deviceId - デバイスID
 * @returns {Object|null} デバイス情報
 */
function getDeviceById(deviceId) {
  const devices = getAllDevices();
  return devices.find(d => d.id === deviceId) || null;
}

/**
 * ユーザーが所有するデバイス一覧を取得
 * @param {string} userId - ユーザーID
 * @returns {Array} デバイスリスト
 */
function getDevicesByUserId(userId) {
  const devices = getAllDevices();
  return devices.filter(d => d.ownerId === userId);
}

/**
 * カテゴリーでデバイスをフィルター
 * @param {string} category - カテゴリー名
 * @returns {Array} デバイスリスト
 */
function getDevicesByCategory(category) {
  const devices = getAllDevices();
  return devices.filter(d => d.category === category);
}

/**
 * ステータスでデバイスをフィルター
 * @param {string} status - ステータス（available, rented, maintenance）
 * @returns {Array} デバイスリスト
 */
function getDevicesByStatus(status) {
  const devices = getAllDevices();
  return devices.filter(d => d.status === status);
}

/**
 * 新しいデバイスを追加
 * @param {Object} deviceData - デバイス情報
 * @returns {Object} 追加されたデバイス
 */
function addDevice(deviceData) {
  const devices = getAllDevices();
  const currentUser = getCurrentUser();

  if (!currentUser) {
    return { error: 'ログインが必要です' };
  }

  const newDevice = {
    id: generateId('device'),
    ownerId: currentUser.id,
    name: deviceData.name,
    category: deviceData.category,
    imageUrl: deviceData.imageUrl || 'https://via.placeholder.com/400x300?text=No+Image',
    dailyRate: parseInt(deviceData.dailyRate),
    status: 'available',
    description: deviceData.description || '',
    purchaseLinks: deviceData.purchaseLinks || {},
    averageRating: 0,
    reviewCount: 0,
    createdAt: new Date().toISOString()
  };

  devices.push(newDevice);
  saveToStorage(STORAGE_KEYS.DEVICES, devices);

  return newDevice;
}

/**
 * デバイス情報を更新
 * @param {string} deviceId - デバイスID
 * @param {Object} updates - 更新内容
 * @returns {boolean} 成功/失敗
 */
function updateDevice(deviceId, updates) {
  const devices = getAllDevices();
  const deviceIndex = devices.findIndex(d => d.id === deviceId);

  if (deviceIndex === -1) {
    return { success: false, error: 'デバイスが見つかりません' };
  }

  const device = devices[deviceIndex];
  const currentUser = getCurrentUser();

  // 所有者のみが更新可能
  if (!currentUser || device.ownerId !== currentUser.id) {
    return { success: false, error: '権限がありません' };
  }

  devices[deviceIndex] = {
    ...device,
    ...updates,
    id: deviceId, // IDは変更不可
    ownerId: device.ownerId // 所有者も変更不可
  };

  saveToStorage(STORAGE_KEYS.DEVICES, devices);

  return { success: true, device: devices[deviceIndex] };
}

/**
 * デバイスを削除
 * @param {string} deviceId - デバイスID
 * @returns {boolean} 成功/失敗
 */
function deleteDevice(deviceId) {
  const devices = getAllDevices();
  const device = devices.find(d => d.id === deviceId);
  const currentUser = getCurrentUser();

  if (!device) {
    return { success: false, error: 'デバイスが見つかりません' };
  }

  // 所有者のみが削除可能
  if (!currentUser || device.ownerId !== currentUser.id) {
    return { success: false, error: '権限がありません' };
  }

  const updatedDevices = devices.filter(d => d.id !== deviceId);
  saveToStorage(STORAGE_KEYS.DEVICES, updatedDevices);

  // 関連するレビューとレンタルも削除
  const reviews = getFromStorage(STORAGE_KEYS.REVIEWS) || [];
  const updatedReviews = reviews.filter(r => r.deviceId !== deviceId);
  saveToStorage(STORAGE_KEYS.REVIEWS, updatedReviews);

  const rentals = getFromStorage(STORAGE_KEYS.RENTALS) || [];
  const updatedRentals = rentals.filter(r => r.deviceId !== deviceId);
  saveToStorage(STORAGE_KEYS.RENTALS, updatedRentals);

  // お気に入りからも削除
  const favorites = getFromStorage(STORAGE_KEYS.FAVORITES) || [];
  favorites.forEach(fav => {
    fav.deviceIds = fav.deviceIds.filter(id => id !== deviceId);
  });
  saveToStorage(STORAGE_KEYS.FAVORITES, favorites);

  return { success: true };
}

/**
 * デバイスのステータスを更新
 * @param {string} deviceId - デバイスID
 * @param {string} status - 新しいステータス
 * @returns {boolean} 成功/失敗
 */
function updateDeviceStatus(deviceId, status) {
  const devices = getAllDevices();
  const deviceIndex = devices.findIndex(d => d.id === deviceId);

  if (deviceIndex === -1) {
    return false;
  }

  devices[deviceIndex].status = status;
  saveToStorage(STORAGE_KEYS.DEVICES, devices);

  return true;
}

/**
 * デバイスの評価を更新
 * @param {string} deviceId - デバイスID
 */
function updateDeviceRating(deviceId) {
  const devices = getAllDevices();
  const deviceIndex = devices.findIndex(d => d.id === deviceId);

  if (deviceIndex === -1) {
    return;
  }

  const reviews = getFromStorage(STORAGE_KEYS.REVIEWS) || [];
  const deviceReviews = reviews.filter(r => r.deviceId === deviceId);

  if (deviceReviews.length === 0) {
    devices[deviceIndex].averageRating = 0;
    devices[deviceIndex].reviewCount = 0;
  } else {
    const totalRating = deviceReviews.reduce((sum, r) => sum + r.rating, 0);
    devices[deviceIndex].averageRating = Math.round((totalRating / deviceReviews.length) * 10) / 10;
    devices[deviceIndex].reviewCount = deviceReviews.length;
  }

  saveToStorage(STORAGE_KEYS.DEVICES, devices);
}

/**
 * デバイスカードのHTMLを生成
 * @param {Object} device - デバイス情報
 * @returns {string} HTML文字列
 */
function generateDeviceCard(device) {
  const owner = getUserById(device.ownerId);
  const currentUser = getCurrentUser();
  const isFavorite = currentUser ? isDeviceFavorited(currentUser.id, device.id) : false;

  return `
    <div class="card device-card" data-device-id="${device.id}">
      <div class="device-card-image-wrapper">
        <img src="${device.imageUrl}" alt="${device.name}" class="card-image" loading="lazy">
        ${getStatusBadge(device.status)}
        ${currentUser ? `
          <div class="device-card-favorite ${isFavorite ? 'active' : ''}" onclick="toggleFavorite('${device.id}')">
            ${isFavorite ? '❤️' : '🤍'}
          </div>
        ` : ''}
      </div>
      <div class="card-body device-card-info">
        <span class="device-card-category">${getCategoryIcon(device.category)} ${device.category}</span>
        <h3 class="card-title">${escapeHtml(device.name)}</h3>
        <p class="device-card-description">${escapeHtml(device.description)}</p>
        <div class="rating mb-sm">
          ${generateStarRating(device.averageRating)}
          <span class="rating-count">(${device.reviewCount}件)</span>
        </div>
        <div class="device-card-price">
          ${formatPrice(device.dailyRate)}
          <span class="device-card-price-label">/日</span>
        </div>
        ${owner ? `
          <div class="text-secondary" style="font-size: 0.875rem; margin-top: 8px;">
            貸出者: ${escapeHtml(owner.username)}
          </div>
        ` : ''}
        <div class="device-card-actions">
          <button class="btn btn-primary btn-sm btn-block-mobile" onclick="window.location.href='device-detail.html?id=${device.id}'">
            詳細を見る
          </button>
          ${device.status === 'available' ? `
            <button class="btn btn-secondary btn-sm btn-block-mobile" onclick="openRentalModal('${device.id}')">
              レンタル
            </button>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

/**
 * デバイス一覧を表示
 * @param {Array} devices - デバイスリスト
 * @param {string} containerId - 表示先のコンテナID
 */
function renderDevices(devices, containerId = 'devices-container') {
  const container = document.getElementById(containerId);

  if (!container) {
    console.error('Container not found:', containerId);
    return;
  }

  if (devices.length === 0) {
    container.innerHTML = `
      <div class="text-center" style="grid-column: 1 / -1; padding: 48px 0;">
        <p style="font-size: 1.125rem; color: var(--text-secondary);">
          デバイスが見つかりませんでした
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = devices.map(device => generateDeviceCard(device)).join('');
}

/**
 * 人気順にデバイスをソート
 * @param {Array} devices - デバイスリスト
 * @returns {Array} ソートされたデバイスリスト
 */
function sortDevicesByPopularity(devices) {
  return [...devices].sort((a, b) => {
    // レビュー数と評価の総合スコアで比較
    const scoreA = a.averageRating * a.reviewCount;
    const scoreB = b.averageRating * b.reviewCount;
    return scoreB - scoreA;
  });
}

/**
 * 価格順にデバイスをソート
 * @param {Array} devices - デバイスリスト
 * @param {string} order - ソート順（'asc' or 'desc'）
 * @returns {Array} ソートされたデバイスリスト
 */
function sortDevicesByPrice(devices, order = 'asc') {
  return [...devices].sort((a, b) => {
    return order === 'asc' ? a.dailyRate - b.dailyRate : b.dailyRate - a.dailyRate;
  });
}

/**
 * 新着順にデバイスをソート
 * @param {Array} devices - デバイスリスト
 * @returns {Array} ソートされたデバイスリスト
 */
function sortDevicesByDate(devices) {
  return [...devices].sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

/**
 * 評価順にデバイスをソート
 * @param {Array} devices - デバイスリスト
 * @returns {Array} ソートされたデバイスリスト
 */
function sortDevicesByRating(devices) {
  return [...devices].sort((a, b) => {
    return b.averageRating - a.averageRating;
  });
}

/**
 * すべてのカテゴリーを取得
 * @returns {Array} カテゴリーリスト
 */
function getAllCategories() {
  const devices = getAllDevices();
  const categories = devices.map(d => d.category);
  return uniqueArray(categories).sort();
}

/**
 * デバイスの詳細情報をHTMLで生成
 * @param {Object} device - デバイス情報
 * @returns {string} HTML文字列
 */
function generateDeviceDetailHTML(device) {
  const owner = getUserById(device.ownerId);
  const currentUser = getCurrentUser();
  const isOwner = currentUser && currentUser.id === device.ownerId;

  return `
    <div class="device-detail">
      <div class="row">
        <div class="col" style="flex: 1;">
          <img src="${device.imageUrl}" alt="${device.name}" style="width: 100%; border-radius: 12px;">
        </div>
        <div class="col" style="flex: 1;">
          <div class="mb-md">
            <span class="device-card-category">${getCategoryIcon(device.category)} ${device.category}</span>
            ${getStatusBadge(device.status)}
          </div>
          <h1 class="page-title">${escapeHtml(device.name)}</h1>
          <div class="rating mb-md">
            ${generateStarRating(device.averageRating)}
            <span class="rating-count">(${device.reviewCount}件のレビュー)</span>
          </div>
          <p class="mb-lg" style="font-size: 1.125rem; line-height: 1.8;">
            ${escapeHtml(device.description)}
          </p>
          <div class="mb-lg">
            <div class="device-card-price" style="font-size: 2.5rem;">
              ${formatPrice(device.dailyRate)}
              <span class="device-card-price-label">/日</span>
            </div>
          </div>
          ${owner ? `
            <div class="card mb-lg">
              <div class="card-body">
                <div style="display: flex; align-items: center; gap: 16px;">
                  <img src="${owner.profileImage}" alt="${owner.username}" style="width: 60px; height: 60px; border-radius: 50%;">
                  <div>
                    <div class="font-bold" style="font-size: 1.125rem;">${escapeHtml(owner.username)}</div>
                    <div class="rating">
                      ${generateStarRating(owner.rating)}
                      <span class="rating-count">(${owner.totalRentals}件の貸出実績)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ` : ''}
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            ${device.status === 'available' && !isOwner ? `
              <button class="btn btn-primary btn-lg" onclick="openRentalModal('${device.id}')">
                レンタルする
              </button>
            ` : ''}
            ${isOwner ? `
              <button class="btn btn-secondary btn-lg" onclick="openEditDeviceModal('${device.id}')">
                編集
              </button>
              <button class="btn btn-secondary btn-lg" onclick="deleteDeviceConfirm('${device.id}')">
                削除
              </button>
            ` : ''}
            ${device.purchaseLinks.amazon ? `
              <a href="${device.purchaseLinks.amazon}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-lg">
                Amazonで購入
              </a>
            ` : ''}
            ${device.purchaseLinks.rakuten ? `
              <a href="${device.purchaseLinks.rakuten}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-lg">
                楽天で購入
              </a>
            ` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}
