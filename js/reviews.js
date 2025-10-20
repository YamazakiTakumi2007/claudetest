// ===================================
// レビュー機能
// ===================================

/**
 * すべてのレビューを取得
 * @returns {Array} レビューリスト
 */
function getAllReviews() {
  return getFromStorage(STORAGE_KEYS.REVIEWS) || [];
}

/**
 * デバイスのレビューを取得
 * @param {string} deviceId - デバイスID
 * @returns {Array} レビューリスト
 */
function getReviewsByDeviceId(deviceId) {
  const reviews = getAllReviews();
  return reviews.filter(r => r.deviceId === deviceId);
}

/**
 * ユーザーのレビューを取得
 * @param {string} userId - ユーザーID
 * @returns {Array} レビューリスト
 */
function getReviewsByUserId(userId) {
  const reviews = getAllReviews();
  return reviews.filter(r => r.userId === userId);
}

/**
 * 新しいレビューを追加
 * @param {Object} reviewData - レビュー情報
 * @returns {Object} 追加されたレビュー
 */
function addReview(reviewData) {
  const reviews = getAllReviews();
  const currentUser = getCurrentUser();

  if (!currentUser) {
    return { error: 'ログインが必要です' };
  }

  // バリデーション
  if (!reviewData.deviceId) {
    return { error: 'デバイスIDが必要です' };
  }

  if (!reviewData.rating || reviewData.rating < 1 || reviewData.rating > 5) {
    return { error: '評価は1〜5の範囲で設定してください' };
  }

  if (!reviewData.title || reviewData.title.trim().length === 0) {
    return { error: 'タイトルを入力してください' };
  }

  if (!reviewData.content || reviewData.content.trim().length === 0) {
    return { error: 'レビュー内容を入力してください' };
  }

  const newReview = {
    id: generateId('review'),
    deviceId: reviewData.deviceId,
    userId: currentUser.id,
    userName: currentUser.username,
    userAvatar: currentUser.profileImage,
    rating: parseInt(reviewData.rating),
    title: reviewData.title.trim(),
    content: reviewData.content.trim(),
    experienceDate: reviewData.experienceDate || new Date().toISOString().split('T')[0],
    helpful: 0,
    isPurchaser: reviewData.isPurchaser || false,
    createdAt: new Date().toISOString()
  };

  reviews.push(newReview);
  saveToStorage(STORAGE_KEYS.REVIEWS, reviews);

  // デバイスの評価を更新
  updateDeviceRating(reviewData.deviceId);

  return newReview;
}

/**
 * レビューを削除
 * @param {string} reviewId - レビューID
 * @returns {boolean} 成功/失敗
 */
function deleteReview(reviewId) {
  const reviews = getAllReviews();
  const review = reviews.find(r => r.id === reviewId);
  const currentUser = getCurrentUser();

  if (!review) {
    return { success: false, error: 'レビューが見つかりません' };
  }

  // 自分のレビューのみ削除可能
  if (!currentUser || review.userId !== currentUser.id) {
    return { success: false, error: '権限がありません' };
  }

  const updatedReviews = reviews.filter(r => r.id !== reviewId);
  saveToStorage(STORAGE_KEYS.REVIEWS, updatedReviews);

  // デバイスの評価を更新
  updateDeviceRating(review.deviceId);

  return { success: true };
}

/**
 * レビューを編集
 * @param {string} reviewId - レビューID
 * @param {Object} updates - 更新内容
 * @returns {Object} 更新結果
 */
function updateReview(reviewId, updates) {
  const reviews = getAllReviews();
  const reviewIndex = reviews.findIndex(r => r.id === reviewId);
  const currentUser = getCurrentUser();

  if (reviewIndex === -1) {
    return { success: false, error: 'レビューが見つかりません' };
  }

  const review = reviews[reviewIndex];

  // 自分のレビューのみ編集可能
  if (!currentUser || review.userId !== currentUser.id) {
    return { success: false, error: '権限がありません' };
  }

  reviews[reviewIndex] = {
    ...review,
    ...updates,
    id: reviewId, // IDは変更不可
    userId: review.userId, // ユーザーIDも変更不可
    deviceId: review.deviceId // デバイスIDも変更不可
  };

  saveToStorage(STORAGE_KEYS.REVIEWS, reviews);

  // デバイスの評価を更新
  updateDeviceRating(review.deviceId);

  return { success: true, review: reviews[reviewIndex] };
}

/**
 * レビューが参考になったボタンを押す
 * @param {string} reviewId - レビューID
 */
function incrementHelpful(reviewId) {
  const reviews = getAllReviews();
  const reviewIndex = reviews.findIndex(r => r.id === reviewId);

  if (reviewIndex === -1) {
    return false;
  }

  reviews[reviewIndex].helpful = (reviews[reviewIndex].helpful || 0) + 1;
  saveToStorage(STORAGE_KEYS.REVIEWS, reviews);

  return true;
}

/**
 * レビューカードのHTMLを生成
 * @param {Object} review - レビュー情報
 * @returns {string} HTML文字列
 */
function generateReviewCard(review) {
  const currentUser = getCurrentUser();
  const isOwner = currentUser && currentUser.id === review.userId;

  return `
    <div class="review-card" data-review-id="${review.id}">
      <div class="review-header">
        <img src="${review.userAvatar}" alt="${review.userName}" class="review-avatar">
        <div class="review-author-info">
          <div class="review-author-name">
            ${escapeHtml(review.userName)}
            ${review.isPurchaser ? '<span class="review-badge">購入者</span>' : ''}
          </div>
          <div class="review-date">${getRelativeTime(review.createdAt)}</div>
        </div>
        <div class="rating">
          ${generateStarRating(review.rating)}
        </div>
      </div>
      <h4 class="review-title">${escapeHtml(review.title)}</h4>
      <p class="review-content">${escapeHtml(review.content).replace(/\n/g, '<br>')}</p>
      <div class="review-footer">
        <div class="review-helpful" onclick="handleHelpfulClick('${review.id}')">
          👍 参考になった (${review.helpful})
        </div>
        ${isOwner ? `
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-text btn-sm" onclick="editReviewModal('${review.id}')">編集</button>
            <button class="btn btn-text btn-sm" onclick="deleteReviewConfirm('${review.id}')">削除</button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

/**
 * レビュー一覧を表示
 * @param {Array} reviews - レビューリスト
 * @param {string} containerId - 表示先のコンテナID
 */
function renderReviews(reviews, containerId = 'reviews-container') {
  const container = document.getElementById(containerId);

  if (!container) {
    console.error('Container not found:', containerId);
    return;
  }

  if (reviews.length === 0) {
    container.innerHTML = `
      <div class="text-center" style="padding: 48px 0;">
        <p style="font-size: 1.125rem; color: var(--text-secondary);">
          まだレビューがありません
        </p>
        <p style="color: var(--text-secondary); margin-top: 8px;">
          最初のレビューを投稿してみませんか？
        </p>
      </div>
    `;
    return;
  }

  container.innerHTML = reviews.map(review => generateReviewCard(review)).join('');
}

/**
 * レビューの統計情報を生成
 * @param {Array} reviews - レビューリスト
 * @returns {Object} 統計情報
 */
function getReviewStats(reviews) {
  if (reviews.length === 0) {
    return {
      averageRating: 0,
      totalReviews: 0,
      ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    };
  }

  const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = totalRating / reviews.length;

  const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    ratingDistribution[r.rating]++;
  });

  return {
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews: reviews.length,
    ratingDistribution
  };
}

/**
 * レビュー統計のHTMLを生成
 * @param {Object} stats - 統計情報
 * @returns {string} HTML文字列
 */
function generateReviewStatsHTML(stats) {
  const maxCount = Math.max(...Object.values(stats.ratingDistribution));

  return `
    <div class="card mb-lg">
      <div class="card-body">
        <h3 class="card-title mb-lg">評価の分布</h3>
        <div style="display: flex; gap: 32px; align-items: center; flex-wrap: wrap;">
          <div style="text-align: center;">
            <div style="font-size: 3rem; font-weight: bold; color: var(--primary-color);">
              ${stats.averageRating.toFixed(1)}
            </div>
            <div class="rating">
              ${generateStarRating(stats.averageRating)}
            </div>
            <div class="text-secondary mt-sm">${stats.totalReviews}件のレビュー</div>
          </div>
          <div style="flex: 1; min-width: 300px;">
            ${[5, 4, 3, 2, 1].map(rating => {
              const count = stats.ratingDistribution[rating];
              const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
              return `
                <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px;">
                  <span style="width: 60px;">★${rating}</span>
                  <div style="flex: 1; height: 12px; background-color: var(--border-color); border-radius: 6px; overflow: hidden;">
                    <div style="width: ${percentage}%; height: 100%; background-color: var(--primary-color); transition: width 0.3s;"></div>
                  </div>
                  <span style="width: 40px; text-align: right; color: var(--text-secondary);">${count}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * レビューをソート
 * @param {Array} reviews - レビューリスト
 * @param {string} sortBy - ソート基準（'newest', 'oldest', 'highest', 'helpful'）
 * @returns {Array} ソートされたレビューリスト
 */
function sortReviews(reviews, sortBy = 'newest') {
  const sorted = [...reviews];

  switch (sortBy) {
    case 'newest':
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case 'highest':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'helpful':
      return sorted.sort((a, b) => (b.helpful || 0) - (a.helpful || 0));
    default:
      return sorted;
  }
}

/**
 * レビューをフィルター
 * @param {Array} reviews - レビューリスト
 * @param {number} minRating - 最小評価（1-5）
 * @returns {Array} フィルターされたレビューリスト
 */
function filterReviewsByRating(reviews, minRating) {
  return reviews.filter(r => r.rating >= minRating);
}

/**
 * 「参考になった」ボタンのクリックハンドラー
 * @param {string} reviewId - レビューID
 */
function handleHelpfulClick(reviewId) {
  if (incrementHelpful(reviewId)) {
    const review = getAllReviews().find(r => r.id === reviewId);
    const helpfulElement = document.querySelector(`[data-review-id="${reviewId}"] .review-helpful`);
    if (helpfulElement) {
      helpfulElement.innerHTML = `👍 参考になった (${review.helpful})`;
      showAlert('参考になったを送信しました', 'success');
    }
  }
}

/**
 * レビュー削除確認
 * @param {string} reviewId - レビューID
 */
function deleteReviewConfirm(reviewId) {
  if (confirm('このレビューを削除してもよろしいですか？')) {
    const result = deleteReview(reviewId);
    if (result.success) {
      showAlert('レビューを削除しました', 'success');
      setTimeout(() => window.location.reload(), 1000);
    } else {
      showAlert(result.error, 'error');
    }
  }
}
