// ===================================
// 認証機能
// ===================================

/**
 * ユーザーログイン
 * @param {string} email - メールアドレス
 * @param {string} password - パスワード
 * @returns {Object|null} ログイン成功時はユーザー情報、失敗時はnull
 */
function login(email, password) {
  const users = getFromStorage(STORAGE_KEYS.USERS) || [];
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    // パスワードを除外したユーザー情報を保存
    const { password: _, ...userWithoutPassword } = user;
    saveToStorage(STORAGE_KEYS.CURRENT_USER, userWithoutPassword);
    return userWithoutPassword;
  }

  return null;
}

/**
 * ユーザー登録
 * @param {Object} userData - ユーザー情報
 * @returns {Object|null} 登録成功時はユーザー情報、失敗時はnull
 */
function register(userData) {
  const users = getFromStorage(STORAGE_KEYS.USERS) || [];

  // メールアドレスの重複チェック
  if (users.some(u => u.email === userData.email)) {
    return { error: 'このメールアドレスは既に登録されています' };
  }

  // ユーザー名の重複チェック
  if (users.some(u => u.username === userData.username)) {
    return { error: 'このユーザー名は既に使用されています' };
  }

  // 新しいユーザーを作成
  const newUser = {
    id: generateId('user'),
    username: userData.username,
    email: userData.email,
    password: userData.password,
    profileImage: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
    bio: userData.bio || '',
    rating: 5.0,
    totalRentals: 0,
    affiliateIds: {},
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveToStorage(STORAGE_KEYS.USERS, users);

  // 自動ログイン
  const { password: _, ...userWithoutPassword } = newUser;
  saveToStorage(STORAGE_KEYS.CURRENT_USER, userWithoutPassword);

  // お気に入りリストを初期化
  const favorites = getFromStorage(STORAGE_KEYS.FAVORITES) || [];
  favorites.push({
    userId: newUser.id,
    deviceIds: []
  });
  saveToStorage(STORAGE_KEYS.FAVORITES, favorites);

  return userWithoutPassword;
}

/**
 * ログアウト
 */
function logout() {
  removeFromStorage(STORAGE_KEYS.CURRENT_USER);
}

/**
 * 現在ログイン中のユーザーを取得
 * @returns {Object|null} ユーザー情報
 */
function getCurrentUser() {
  return getFromStorage(STORAGE_KEYS.CURRENT_USER);
}

/**
 * ログイン状態をチェック
 * @returns {boolean} ログインしているかどうか
 */
function isLoggedIn() {
  return getCurrentUser() !== null;
}

/**
 * ユーザープロフィールを更新
 * @param {string} userId - ユーザーID
 * @param {Object} updates - 更新内容
 * @returns {boolean} 成功/失敗
 */
function updateUserProfile(userId, updates) {
  const users = getFromStorage(STORAGE_KEYS.USERS) || [];
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return false;
  }

  // ユーザー情報を更新
  users[userIndex] = {
    ...users[userIndex],
    ...updates,
    id: userId // IDは変更不可
  };

  saveToStorage(STORAGE_KEYS.USERS, users);

  // 現在のユーザーの場合、current_userも更新
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    const { password: _, ...userWithoutPassword } = users[userIndex];
    saveToStorage(STORAGE_KEYS.CURRENT_USER, userWithoutPassword);
  }

  return true;
}

/**
 * パスワードを変更
 * @param {string} userId - ユーザーID
 * @param {string} oldPassword - 現在のパスワード
 * @param {string} newPassword - 新しいパスワード
 * @returns {boolean} 成功/失敗
 */
function changePassword(userId, oldPassword, newPassword) {
  const users = getFromStorage(STORAGE_KEYS.USERS) || [];
  const user = users.find(u => u.id === userId);

  if (!user) {
    return { success: false, error: 'ユーザーが見つかりません' };
  }

  if (user.password !== oldPassword) {
    return { success: false, error: '現在のパスワードが正しくありません' };
  }

  if (!validatePassword(newPassword)) {
    return { success: false, error: 'パスワードは8文字以上である必要があります' };
  }

  user.password = newPassword;
  saveToStorage(STORAGE_KEYS.USERS, users);

  return { success: true };
}

/**
 * ユーザーIDからユーザー情報を取得
 * @param {string} userId - ユーザーID
 * @returns {Object|null} ユーザー情報（パスワードを除く）
 */
function getUserById(userId) {
  const users = getFromStorage(STORAGE_KEYS.USERS) || [];
  const user = users.find(u => u.id === userId);

  if (user) {
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  return null;
}

/**
 * ログインが必要なページへのアクセスチェック
 * ログインしていない場合はログインページにリダイレクト
 */
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
  }
}

/**
 * アフィリエイトIDを設定
 * @param {string} userId - ユーザーID
 * @param {Object} affiliateIds - アフィリエイトID（rakuten, amazon）
 * @returns {boolean} 成功/失敗
 */
function setAffiliateIds(userId, affiliateIds) {
  const users = getFromStorage(STORAGE_KEYS.USERS) || [];
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return false;
  }

  users[userIndex].affiliateIds = {
    ...users[userIndex].affiliateIds,
    ...affiliateIds
  };

  saveToStorage(STORAGE_KEYS.USERS, users);

  // 現在のユーザーの場合、current_userも更新
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    const { password: _, ...userWithoutPassword } = users[userIndex];
    saveToStorage(STORAGE_KEYS.CURRENT_USER, userWithoutPassword);
  }

  return true;
}

/**
 * ユーザーの評価を更新
 * @param {string} userId - ユーザーID
 * @param {number} newRating - 新しい評価
 */
function updateUserRating(userId, newRating) {
  const users = getFromStorage(STORAGE_KEYS.USERS) || [];
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return false;
  }

  // 現在の評価と新しい評価の平均を計算
  const currentRating = users[userIndex].rating || 5.0;
  const totalRentals = users[userIndex].totalRentals || 0;
  const updatedRating = ((currentRating * totalRentals) + newRating) / (totalRentals + 1);

  users[userIndex].rating = Math.round(updatedRating * 10) / 10;
  users[userIndex].totalRentals = totalRentals + 1;

  saveToStorage(STORAGE_KEYS.USERS, users);

  return true;
}

/**
 * ユーザーの統計情報を取得
 * @param {string} userId - ユーザーID
 * @returns {Object} 統計情報
 */
function getUserStats(userId) {
  const devices = getFromStorage(STORAGE_KEYS.DEVICES) || [];
  const rentals = getFromStorage(STORAGE_KEYS.RENTALS) || [];
  const reviews = getFromStorage(STORAGE_KEYS.REVIEWS) || [];

  const userDevices = devices.filter(d => d.ownerId === userId);
  const asOwner = rentals.filter(r => r.ownerId === userId);
  const asRenter = rentals.filter(r => r.renterId === userId);
  const userReviews = reviews.filter(r => r.userId === userId);

  // 総収益を計算
  const totalEarnings = asOwner
    .filter(r => r.status === 'returned' || r.status === 'active')
    .reduce((sum, r) => sum + r.totalCost, 0);

  // 今月の収益を計算
  const now = new Date();
  const thisMonth = asOwner
    .filter(r => {
      const rentalDate = new Date(r.createdAt);
      return rentalDate.getMonth() === now.getMonth() &&
             rentalDate.getFullYear() === now.getFullYear() &&
             (r.status === 'returned' || r.status === 'active');
    })
    .reduce((sum, r) => sum + r.totalCost, 0);

  return {
    totalDevices: userDevices.length,
    availableDevices: userDevices.filter(d => d.status === 'available').length,
    totalEarnings,
    thisMonthEarnings: thisMonth,
    rentalsAsOwner: asOwner.length,
    rentalsAsRenter: asRenter.length,
    totalReviews: userReviews.length,
    pendingRentals: asOwner.filter(r => r.status === 'requested').length
  };
}
