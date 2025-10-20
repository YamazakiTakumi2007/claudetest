// ===================================
// レンタル予約機能
// ===================================

/**
 * すべてのレンタルを取得
 * @returns {Array} レンタルリスト
 */
function getAllRentals() {
  return getFromStorage(STORAGE_KEYS.RENTALS) || [];
}

/**
 * レンタルIDからレンタル情報を取得
 * @param {string} rentalId - レンタルID
 * @returns {Object|null} レンタル情報
 */
function getRentalById(rentalId) {
  const rentals = getAllRentals();
  return rentals.find(r => r.id === rentalId) || null;
}

/**
 * デバイスのレンタル履歴を取得
 * @param {string} deviceId - デバイスID
 * @returns {Array} レンタルリスト
 */
function getRentalsByDeviceId(deviceId) {
  const rentals = getAllRentals();
  return rentals.filter(r => r.deviceId === deviceId);
}

/**
 * ユーザーが借りているレンタルを取得
 * @param {string} userId - ユーザーID
 * @returns {Array} レンタルリスト
 */
function getRentalsByRenterId(userId) {
  const rentals = getAllRentals();
  return rentals.filter(r => r.renterId === userId);
}

/**
 * ユーザーが貸しているレンタルを取得
 * @param {string} userId - ユーザーID
 * @returns {Array} レンタルリスト
 */
function getRentalsByOwnerId(userId) {
  const rentals = getAllRentals();
  return rentals.filter(r => r.ownerId === userId);
}

/**
 * 新しいレンタル予約を作成
 * @param {Object} rentalData - レンタル情報
 * @returns {Object} 作成されたレンタル
 */
function createRental(rentalData) {
  const rentals = getAllRentals();
  const currentUser = getCurrentUser();

  if (!currentUser) {
    return { error: 'ログインが必要です' };
  }

  const device = getDeviceById(rentalData.deviceId);
  if (!device) {
    return { error: 'デバイスが見つかりません' };
  }

  if (device.status !== 'available') {
    return { error: 'このデバイスは現在レンタルできません' };
  }

  if (device.ownerId === currentUser.id) {
    return { error: '自分のデバイスはレンタルできません' };
  }

  // 日付のバリデーション
  const startDate = new Date(rentalData.startDate);
  const endDate = new Date(rentalData.endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (startDate < today) {
    return { error: '開始日は今日以降の日付を選択してください' };
  }

  if (endDate <= startDate) {
    return { error: '終了日は開始日より後の日付を選択してください' };
  }

  // レンタル日数を計算
  const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
  const totalCost = days * device.dailyRate;

  const newRental = {
    id: generateId('rental'),
    deviceId: device.id,
    renterId: currentUser.id,
    ownerId: device.ownerId,
    startDate: rentalData.startDate,
    endDate: rentalData.endDate,
    status: 'requested', // requested, approved, active, returned, cancelled
    pickupMethod: rentalData.pickupMethod || '対面',
    totalCost: totalCost,
    createdAt: new Date().toISOString()
  };

  rentals.push(newRental);
  saveToStorage(STORAGE_KEYS.RENTALS, rentals);

  // 通知を作成
  createNotification(device.ownerId, {
    type: 'rental_request',
    message: `${currentUser.username}さんから「${device.name}」のレンタルリクエストがありました`,
    link: `dashboard.html?tab=rentals`,
    data: { rentalId: newRental.id }
  });

  return newRental;
}

/**
 * レンタルのステータスを更新
 * @param {string} rentalId - レンタルID
 * @param {string} status - 新しいステータス
 * @returns {Object} 更新結果
 */
function updateRentalStatus(rentalId, status) {
  const rentals = getAllRentals();
  const rentalIndex = rentals.findIndex(r => r.id === rentalId);
  const currentUser = getCurrentUser();

  if (rentalIndex === -1) {
    return { success: false, error: 'レンタルが見つかりません' };
  }

  const rental = rentals[rentalIndex];

  // 所有者または借主のみが更新可能
  if (!currentUser || (rental.ownerId !== currentUser.id && rental.renterId !== currentUser.id)) {
    return { success: false, error: '権限がありません' };
  }

  rentals[rentalIndex].status = status;
  saveToStorage(STORAGE_KEYS.RENTALS, rentals);

  // デバイスのステータスも更新
  if (status === 'approved' || status === 'active') {
    updateDeviceStatus(rental.deviceId, 'rented');
  } else if (status === 'returned' || status === 'cancelled') {
    updateDeviceStatus(rental.deviceId, 'available');
  }

  // 通知を作成
  const device = getDeviceById(rental.deviceId);
  if (status === 'approved') {
    createNotification(rental.renterId, {
      type: 'rental_approved',
      message: `「${device.name}」のレンタルが承認されました`,
      link: `dashboard.html?tab=rentals`,
      data: { rentalId: rental.id }
    });
  }

  return { success: true, rental: rentals[rentalIndex] };
}

/**
 * レンタルをキャンセル
 * @param {string} rentalId - レンタルID
 * @returns {Object} キャンセル結果
 */
function cancelRental(rentalId) {
  return updateRentalStatus(rentalId, 'cancelled');
}

/**
 * レンタルを承認
 * @param {string} rentalId - レンタルID
 * @returns {Object} 承認結果
 */
function approveRental(rentalId) {
  return updateRentalStatus(rentalId, 'approved');
}

/**
 * レンタルを返却完了
 * @param {string} rentalId - レンタルID
 * @returns {Object} 返却結果
 */
function returnRental(rentalId) {
  return updateRentalStatus(rentalId, 'returned');
}

/**
 * レンタルカードのHTMLを生成
 * @param {Object} rental - レンタル情報
 * @param {string} viewType - 表示タイプ（'renter' or 'owner'）
 * @returns {string} HTML文字列
 */
function generateRentalCard(rental, viewType = 'renter') {
  const device = getDeviceById(rental.deviceId);
  const renter = getUserById(rental.renterId);
  const owner = getUserById(rental.ownerId);
  const currentUser = getCurrentUser();

  if (!device) return '';

  const otherUser = viewType === 'renter' ? owner : renter;
  const statusText = {
    requested: '承認待ち',
    approved: '承認済み',
    active: 'レンタル中',
    returned: '返却完了',
    cancelled: 'キャンセル'
  };

  const statusClass = {
    requested: 'status-maintenance',
    approved: 'status-available',
    active: 'status-available',
    returned: 'status-rented',
    cancelled: 'status-rented'
  };

  return `
    <div class="card mb-md">
      <div class="card-body">
        <div style="display: flex; gap: 16px; flex-wrap: wrap;">
          <img src="${device.imageUrl}" alt="${device.name}" style="width: 120px; height: 90px; object-fit: cover; border-radius: 8px;">
          <div style="flex: 1; min-width: 200px;">
            <div class="flex-between mb-sm">
              <h3 class="card-title" style="margin: 0;">${escapeHtml(device.name)}</h3>
              <span class="status-badge ${statusClass[rental.status]}">${statusText[rental.status]}</span>
            </div>
            <p class="text-secondary mb-sm">
              ${viewType === 'renter' ? '貸出者' : '借主'}: ${escapeHtml(otherUser.username)}
            </p>
            <p class="text-secondary mb-sm">
              期間: ${formatDate(rental.startDate)} 〜 ${formatDate(rental.endDate)}
            </p>
            <p class="text-secondary mb-sm">
              受け渡し方法: ${rental.pickupMethod}
            </p>
            <p class="font-bold" style="color: var(--primary-color); font-size: 1.25rem;">
              ${formatPrice(rental.totalCost)}
            </p>
          </div>
        </div>
        <div class="mt-md" style="display: flex; gap: 8px; flex-wrap: wrap;">
          ${rental.status === 'requested' && viewType === 'owner' ? `
            <button class="btn btn-primary btn-sm" onclick="handleApproveRental('${rental.id}')">
              承認する
            </button>
            <button class="btn btn-secondary btn-sm" onclick="handleCancelRental('${rental.id}')">
              拒否する
            </button>
          ` : ''}
          ${rental.status === 'requested' && viewType === 'renter' ? `
            <button class="btn btn-secondary btn-sm" onclick="handleCancelRental('${rental.id}')">
              キャンセルする
            </button>
          ` : ''}
          ${rental.status === 'approved' || rental.status === 'active' ? `
            <button class="btn btn-primary btn-sm" onclick="handleReturnRental('${rental.id}')">
              返却完了
            </button>
          ` : ''}
          ${rental.status === 'returned' && viewType === 'renter' ? `
            <button class="btn btn-secondary btn-sm" onclick="window.location.href='device-detail.html?id=${device.id}&review=true'">
              レビューを書く
            </button>
          ` : ''}
          <button class="btn btn-text btn-sm" onclick="window.location.href='device-detail.html?id=${device.id}'">
            デバイスを見る
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * レンタル一覧を表示
 * @param {Array} rentals - レンタルリスト
 * @param {string} containerId - 表示先のコンテナID
 * @param {string} viewType - 表示タイプ
 */
function renderRentals(rentals, containerId, viewType = 'renter') {
  const container = document.getElementById(containerId);

  if (!container) {
    console.error('Container not found:', containerId);
    return;
  }

  if (rentals.length === 0) {
    container.innerHTML = `
      <div class="text-center" style="padding: 48px 0;">
        <p style="font-size: 1.125rem; color: var(--text-secondary);">
          レンタル履歴がありません
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = rentals.map(rental => generateRentalCard(rental, viewType)).join('');
}

/**
 * レンタル承認ハンドラー
 * @param {string} rentalId - レンタルID
 */
function handleApproveRental(rentalId) {
  if (confirm('このレンタルを承認しますか？')) {
    const result = approveRental(rentalId);
    if (result.success) {
      showAlert('レンタルを承認しました', 'success');
      setTimeout(() => window.location.reload(), 1000);
    } else {
      showAlert(result.error, 'error');
    }
  }
}

/**
 * レンタルキャンセルハンドラー
 * @param {string} rentalId - レンタルID
 */
function handleCancelRental(rentalId) {
  if (confirm('このレンタルをキャンセルしますか？')) {
    const result = cancelRental(rentalId);
    if (result.success) {
      showAlert('レンタルをキャンセルしました', 'success');
      setTimeout(() => window.location.reload(), 1000);
    } else {
      showAlert(result.error, 'error');
    }
  }
}

/**
 * レンタル返却ハンドラー
 * @param {string} rentalId - レンタルID
 */
function handleReturnRental(rentalId) {
  if (confirm('返却が完了しましたか？')) {
    const result = returnRental(rentalId);
    if (result.success) {
      showAlert('返却完了しました', 'success');
      setTimeout(() => window.location.reload(), 1000);
    } else {
      showAlert(result.error, 'error');
    }
  }
}

/**
 * 通知を作成
 * @param {string} userId - 通知先ユーザーID
 * @param {Object} notificationData - 通知データ
 */
function createNotification(userId, notificationData) {
  const notifications = getFromStorage(STORAGE_KEYS.NOTIFICATIONS) || [];

  const newNotification = {
    id: generateId('notification'),
    userId: userId,
    type: notificationData.type,
    message: notificationData.message,
    link: notificationData.link || '',
    data: notificationData.data || {},
    isRead: false,
    createdAt: new Date().toISOString()
  };

  notifications.push(newNotification);
  saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

/**
 * ユーザーの通知を取得
 * @param {string} userId - ユーザーID
 * @returns {Array} 通知リスト
 */
function getNotifications(userId) {
  const notifications = getFromStorage(STORAGE_KEYS.NOTIFICATIONS) || [];
  return notifications.filter(n => n.userId === userId).sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );
}

/**
 * 未読通知数を取得
 * @param {string} userId - ユーザーID
 * @returns {number} 未読通知数
 */
function getUnreadNotificationCount(userId) {
  const notifications = getNotifications(userId);
  return notifications.filter(n => !n.isRead).length;
}

/**
 * 通知を既読にする
 * @param {string} notificationId - 通知ID
 */
function markNotificationAsRead(notificationId) {
  const notifications = getFromStorage(STORAGE_KEYS.NOTIFICATIONS) || [];
  const notificationIndex = notifications.findIndex(n => n.id === notificationId);

  if (notificationIndex !== -1) {
    notifications[notificationIndex].isRead = true;
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }
}
