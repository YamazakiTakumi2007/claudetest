// ===================================
// メインアプリケーションロジック
// ===================================

/**
 * ヘッダーを生成
 */
function renderHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  const currentUser = getCurrentUser();
  const unreadCount = currentUser ? getUnreadNotificationCount(currentUser.id) : 0;

  header.innerHTML = `
    <div class="container">
      <div class="header-content">
        <a href="index.html" class="logo">
          <div class="logo-icon">📦</div>
          DeviceShare
        </a>
        <nav class="nav" id="nav-menu">
          <a href="index.html" class="nav-link">ホーム</a>
          <a href="index.html#devices" class="nav-link">デバイス検索</a>
          ${currentUser ? `
            <a href="dashboard.html" class="nav-link">ダッシュボード</a>
            <a href="favorites.html" class="nav-link">お気に入り</a>
          ` : ''}
        </nav>
        <div class="header-actions">
          <button class="mobile-menu-toggle" onclick="toggleMobileMenu()" style="display: none;">
            ☰
          </button>
          ${currentUser ? `
            <div class="notification-icon" onclick="toggleNotificationDropdown()">
              🔔
              ${unreadCount > 0 ? `<span class="notification-badge">${unreadCount}</span>` : ''}
            </div>
            <div class="user-menu dropdown">
              <img src="${currentUser.profileImage}" alt="${currentUser.username}" class="user-avatar dropdown-toggle" onclick="toggleUserDropdown()">
              <div class="dropdown-menu" id="user-dropdown">
                <a href="profile.html" class="dropdown-item">プロフィール</a>
                <a href="dashboard.html" class="dropdown-item">ダッシュボード</a>
                <div class="dropdown-divider"></div>
                <a href="#" class="dropdown-item" onclick="handleLogout()">ログアウト</a>
              </div>
            </div>
          ` : `
            <a href="login.html" class="btn btn-primary">ログイン</a>
          `}
        </div>
      </div>
    </div>
  `;

  // アクティブなナビゲーションリンクをハイライト
  highlightActiveNav();
}

/**
 * フッターを生成
 */
function renderFooter() {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  footer.innerHTML = `
    <div class="container">
      <div class="footer-content">
        <div class="footer-section">
          <h3>DeviceShareについて</h3>
          <p class="text-secondary">
            デバイスを貸し借りして、購入前に実際の使用感を確かめることができるプラットフォームです。
          </p>
          <div class="social-links">
            <a href="#" class="social-icon">📘</a>
            <a href="#" class="social-icon">🐦</a>
            <a href="#" class="social-icon">📸</a>
          </div>
        </div>
        <div class="footer-section">
          <h3>リンク</h3>
          <div class="footer-links">
            <a href="#" class="footer-link">利用規約</a>
            <a href="#" class="footer-link">プライバシーポリシー</a>
            <a href="#" class="footer-link">お問い合わせ</a>
            <a href="#" class="footer-link">ヘルプ</a>
          </div>
        </div>
        <div class="footer-section">
          <h3>カテゴリー</h3>
          <div class="footer-links">
            ${getAllCategories().slice(0, 6).map(cat =>
              `<a href="index.html?category=${encodeURIComponent(cat)}" class="footer-link">${cat}</a>`
            ).join('')}
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        &copy; 2025 DeviceShare. All rights reserved.
      </div>
    </div>
  `;
}

/**
 * アクティブなナビゲーションリンクをハイライト
 */
function highlightActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');

  navLinks.forEach(link => {
    const linkPath = link.getAttribute('href').split('#')[0];
    if (linkPath === currentPath) {
      link.classList.add('active');
    }
  });
}

/**
 * モバイルメニューをトグル
 */
function toggleMobileMenu() {
  const nav = document.getElementById('nav-menu');
  if (nav) {
    nav.classList.toggle('active');
  }
}

/**
 * ユーザードロップダウンをトグル
 */
function toggleUserDropdown() {
  const dropdown = document.querySelector('.user-menu');
  if (dropdown) {
    dropdown.classList.toggle('active');
  }
}

/**
 * 通知ドロップダウンをトグル
 */
function toggleNotificationDropdown() {
  // 通知ドロップダウンの実装（簡易版）
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const notifications = getNotifications(currentUser.id);

  if (notifications.length === 0) {
    showAlert('新しい通知はありません', 'info');
    return;
  }

  // 最新の5件を表示
  const recentNotifications = notifications.slice(0, 5);
  const notificationHTML = recentNotifications.map(n => `
    <div style="padding: 12px; border-bottom: 1px solid var(--border-color); ${!n.isRead ? 'background-color: rgba(227, 30, 36, 0.1);' : ''}">
      <div style="font-weight: ${!n.isRead ? 'bold' : 'normal'};">${escapeHtml(n.message)}</div>
      <div style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 4px;">${getRelativeTime(n.createdAt)}</div>
    </div>
  `).join('');

  showModal('通知', notificationHTML);
}

/**
 * ログアウト処理
 */
function handleLogout() {
  if (confirm('ログアウトしますか？')) {
    logout();
    showAlert('ログアウトしました', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
  }
}

/**
 * モーダルを表示
 * @param {string} title - モーダルタイトル
 * @param {string} content - モーダル内容（HTML）
 * @param {Object} options - オプション
 */
function showModal(title, content, options = {}) {
  const modal = document.getElementById('modal') || createModal();

  const modalContent = modal.querySelector('.modal-content');
  modalContent.innerHTML = `
    <div class="modal-header">
      <h2 class="modal-title">${escapeHtml(title)}</h2>
      <button class="modal-close" onclick="closeModal()">&times;</button>
    </div>
    <div class="modal-body">
      ${content}
    </div>
    ${options.footer ? `<div class="modal-footer">${options.footer}</div>` : ''}
  `;

  modal.classList.add('active');

  // モーダル背景クリックで閉じる
  const backdrop = modal.querySelector('.modal-backdrop');
  backdrop.onclick = closeModal;
}

/**
 * モーダルを作成
 * @returns {HTMLElement} モーダル要素
 */
function createModal() {
  const modal = document.createElement('div');
  modal.id = 'modal';
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-backdrop"></div>
    <div class="modal-content"></div>
  `;
  document.body.appendChild(modal);
  return modal;
}

/**
 * モーダルを閉じる
 */
function closeModal() {
  const modal = document.getElementById('modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * レンタルモーダルを開く
 * @param {string} deviceId - デバイスID
 */
function openRentalModal(deviceId) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    showAlert('レンタルするにはログインが必要です', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
    return;
  }

  const device = getDeviceById(deviceId);
  if (!device) {
    showAlert('デバイスが見つかりません', 'error');
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const content = `
    <form id="rental-form" onsubmit="handleRentalSubmit(event, '${deviceId}')">
      <div class="form-group">
        <label class="form-label">開始日</label>
        <input type="date" name="startDate" class="form-control" min="${today}" value="${today}" required>
      </div>
      <div class="form-group">
        <label class="form-label">終了日</label>
        <input type="date" name="endDate" class="form-control" min="${tomorrow}" value="${tomorrow}" required>
      </div>
      <div class="form-group">
        <label class="form-label">受け渡し方法</label>
        <select name="pickupMethod" class="form-control" required>
          <option value="対面">対面</option>
          <option value="郵送">郵送</option>
        </select>
      </div>
      <div class="form-group">
        <div class="text-secondary">
          料金: ${formatPrice(device.dailyRate)} / 日
        </div>
        <div id="rental-cost" class="text-primary font-bold" style="font-size: 1.5rem; margin-top: 8px;">
          計算中...
        </div>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary" onclick="closeModal()">キャンセル</button>
    <button type="submit" form="rental-form" class="btn btn-primary">レンタルをリクエスト</button>
  `;

  showModal(`${device.name}をレンタル`, content, { footer });

  // 料金計算のリアルタイム更新
  const form = document.getElementById('rental-form');
  const startDateInput = form.querySelector('[name="startDate"]');
  const endDateInput = form.querySelector('[name="endDate"]');
  const costDisplay = document.getElementById('rental-cost');

  function updateCost() {
    const startDate = new Date(startDateInput.value);
    const endDate = new Date(endDateInput.value);

    if (startDate && endDate && endDate >= startDate) {
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
      const total = days * device.dailyRate;
      costDisplay.textContent = `合計: ${formatPrice(total)} (${days}日間)`;
    } else {
      costDisplay.textContent = '日付を正しく選択してください';
    }
  }

  startDateInput.addEventListener('change', updateCost);
  endDateInput.addEventListener('change', updateCost);
  updateCost();
}

/**
 * レンタルフォーム送信処理
 * @param {Event} event - イベント
 * @param {string} deviceId - デバイスID
 */
function handleRentalSubmit(event, deviceId) {
  event.preventDefault();

  const form = event.target;
  const formData = new FormData(form);

  const rentalData = {
    deviceId: deviceId,
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
    pickupMethod: formData.get('pickupMethod')
  };

  showLoading();
  setTimeout(() => {
    const result = createRental(rentalData);
    hideLoading();

    if (result.error) {
      showAlert(result.error, 'error');
    } else {
      closeModal();
      showAlert('レンタルリクエストを送信しました', 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html?tab=rentals';
      }, 1500);
    }
  }, 500);
}

/**
 * レビューモーダルを開く
 * @param {string} deviceId - デバイスID
 */
function openReviewModal(deviceId) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    showAlert('レビューを投稿するにはログインが必要です', 'warning');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
    return;
  }

  const content = `
    <form id="review-form" onsubmit="handleReviewSubmit(event, '${deviceId}')">
      <div class="form-group">
        <label class="form-label">評価</label>
        <div id="star-rating-input" class="rating">
          ${generateStarRating(5, true)}
        </div>
        <input type="hidden" name="rating" value="5" required>
      </div>
      <div class="form-group">
        <label class="form-label">タイトル</label>
        <input type="text" name="title" class="form-control" maxlength="30" placeholder="例: 最高のノイキャン性能！" required>
      </div>
      <div class="form-group">
        <label class="form-label">レビュー内容</label>
        <textarea name="content" class="form-control" rows="5" maxlength="500" placeholder="実際に使ってみた感想を教えてください" required></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">体験日</label>
        <input type="date" name="experienceDate" class="form-control" max="${new Date().toISOString().split('T')[0]}" required>
      </div>
    </form>
  `;

  const footer = `
    <button type="button" class="btn btn-secondary" onclick="closeModal()">キャンセル</button>
    <button type="submit" form="review-form" class="btn btn-primary">投稿する</button>
  `;

  showModal('レビューを投稿', content, { footer });

  // 星評価のクリックイベント
  const stars = document.querySelectorAll('#star-rating-input .star');
  const ratingInput = document.querySelector('input[name="rating"]');

  stars.forEach((star, index) => {
    star.addEventListener('click', () => {
      const rating = index + 1;
      ratingInput.value = rating;

      stars.forEach((s, i) => {
        if (i < rating) {
          s.classList.add('filled');
          s.textContent = '★';
        } else {
          s.classList.remove('filled');
          s.textContent = '☆';
        }
      });
    });
  });
}

/**
 * レビューフォーム送信処理
 * @param {Event} event - イベント
 * @param {string} deviceId - デバイスID
 */
function handleReviewSubmit(event, deviceId) {
  event.preventDefault();

  const form = event.target;
  const formData = new FormData(form);

  const reviewData = {
    deviceId: deviceId,
    rating: parseInt(formData.get('rating')),
    title: formData.get('title'),
    content: formData.get('content'),
    experienceDate: formData.get('experienceDate')
  };

  showLoading();
  setTimeout(() => {
    const result = addReview(reviewData);
    hideLoading();

    if (result.error) {
      showAlert(result.error, 'error');
    } else {
      closeModal();
      showAlert('レビューを投稿しました', 'success');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  }, 500);
}

/**
 * デバイス削除確認
 * @param {string} deviceId - デバイスID
 */
function deleteDeviceConfirm(deviceId) {
  if (confirm('このデバイスを削除してもよろしいですか？')) {
    const result = deleteDevice(deviceId);
    if (result.success) {
      showAlert('デバイスを削除しました', 'success');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    } else {
      showAlert(result.error, 'error');
    }
  }
}

/**
 * ページ初期化
 */
document.addEventListener('DOMContentLoaded', () => {
  // ヘッダーとフッターを生成
  renderHeader();
  renderFooter();

  // Escapeキーでモーダルを閉じる
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // ドロップダウン以外をクリックしたら閉じる
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown')) {
      document.querySelectorAll('.dropdown').forEach(dropdown => {
        dropdown.classList.remove('active');
      });
    }
  });
});
