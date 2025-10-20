// ===================================
// ローカルストレージ管理
// ===================================

const STORAGE_KEYS = {
  USERS: 'deviceShare_users',
  DEVICES: 'deviceShare_devices',
  REVIEWS: 'deviceShare_reviews',
  RENTALS: 'deviceShare_rentals',
  FAVORITES: 'deviceShare_favorites',
  CURRENT_USER: 'deviceShare_currentUser',
  NOTIFICATIONS: 'deviceShare_notifications'
};

// ===================================
// 基本的なストレージ操作
// ===================================

/**
 * ローカルストレージからデータを取得
 * @param {string} key - キー
 * @returns {any} 取得したデータ
 */
function getFromStorage(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Storage get error:', error);
    return null;
  }
}

/**
 * ローカルストレージにデータを保存
 * @param {string} key - キー
 * @param {any} data - 保存するデータ
 */
function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Storage save error:', error);
  }
}

/**
 * ローカルストレージからデータを削除
 * @param {string} key - キー
 */
function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Storage remove error:', error);
  }
}

/**
 * ローカルストレージをクリア
 */
function clearStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Storage clear error:', error);
  }
}

// ===================================
// データ初期化
// ===================================

/**
 * ストレージにダミーデータを初期化
 */
function initializeData() {
  // 既にデータがある場合は初期化しない
  if (getFromStorage(STORAGE_KEYS.DEVICES)) {
    console.log('Data already exists. Skipping initialization.');
    return;
  }

  console.log('Initializing dummy data...');

  // ユーザーデータ
  const users = [
    {
      id: 'user_001',
      username: 'techLover',
      email: 'tech@example.com',
      password: 'password123',
      profileImage: 'https://i.pravatar.cc/150?img=1',
      bio: 'ガジェット好きです。最新のデバイスをいち早く試すのが趣味です。',
      rating: 4.8,
      totalRentals: 25,
      affiliateIds: {
        rakuten: 'rakuten_id_123',
        amazon: 'amazon_id_456'
      },
      createdAt: new Date('2024-01-15').toISOString()
    },
    {
      id: 'user_002',
      username: 'cameraMan',
      email: 'camera@example.com',
      password: 'password123',
      profileImage: 'https://i.pravatar.cc/150?img=2',
      bio: '写真撮影が趣味です。カメラ機材を多数所有しています。',
      rating: 4.9,
      totalRentals: 32,
      affiliateIds: {
        rakuten: 'rakuten_id_789',
        amazon: 'amazon_id_012'
      },
      createdAt: new Date('2024-02-01').toISOString()
    },
    {
      id: 'user_003',
      username: 'musicFan',
      email: 'music@example.com',
      password: 'password123',
      profileImage: 'https://i.pravatar.cc/150?img=3',
      bio: '音楽鑑賞が大好きです。高音質なオーディオ機器を集めています。',
      rating: 4.7,
      totalRentals: 18,
      affiliateIds: {
        rakuten: 'rakuten_id_345',
        amazon: 'amazon_id_678'
      },
      createdAt: new Date('2024-03-10').toISOString()
    },
    {
      id: 'user_004',
      username: 'gameMaster',
      email: 'game@example.com',
      password: 'password123',
      profileImage: 'https://i.pravatar.cc/150?img=4',
      bio: 'ゲーム好きのサラリーマン。VRやARにも興味があります。',
      rating: 4.6,
      totalRentals: 15,
      affiliateIds: {},
      createdAt: new Date('2024-04-05').toISOString()
    }
  ];

  // デバイスデータ
  const devices = [
    {
      id: 'device_001',
      ownerId: 'user_003',
      name: 'Sony WH-1000XM5',
      category: 'ヘッドホン',
      imageUrl: 'https://m.media-amazon.com/images/I/51K9ER3ob+L._AC_SL1500_.jpg',
      dailyRate: 800,
      status: 'available',
      description: '業界最高クラスのノイズキャンセリング機能搭載。通勤や集中作業に最適です。バッテリーは最大30時間持続。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.8,
      reviewCount: 12,
      createdAt: new Date('2024-11-10').toISOString()
    },
    {
      id: 'device_002',
      ownerId: 'user_001',
      name: 'Apple Watch Series 9',
      category: 'スマートウォッチ',
      imageUrl: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/watch-card-40-s9-202309?wid=680&hei=528&fmt=p-jpg&qlt=95&.v=1693609904107',
      dailyRate: 1200,
      status: 'available',
      description: '最新のApple Watch。健康管理機能が充実し、ワークアウトの記録も正確です。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.9,
      reviewCount: 15,
      createdAt: new Date('2024-12-01').toISOString()
    },
    {
      id: 'device_003',
      ownerId: 'user_002',
      name: 'Canon EOS R6 Mark II',
      category: 'カメラ',
      imageUrl: 'https://cweb.canon.jp/eos/lineup/r6mk2/image/index-hero-image.png',
      dailyRate: 3000,
      status: 'available',
      description: 'プロフェッショナル向けミラーレスカメラ。高速連写と優れたオートフォーカス性能。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.9,
      reviewCount: 8,
      createdAt: new Date('2024-10-15').toISOString()
    },
    {
      id: 'device_004',
      ownerId: 'user_001',
      name: 'iPad Pro 12.9インチ',
      category: 'タブレット',
      imageUrl: 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/ipad-pro-12-select-wifi-spacegray-202104?wid=470&hei=556&fmt=p-jpg&qlt=95&.v=1617126613000',
      dailyRate: 1500,
      status: 'rented',
      description: 'クリエイティブワークに最適な大画面タブレット。Apple Pencil対応。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.7,
      reviewCount: 10,
      createdAt: new Date('2024-11-20').toISOString()
    },
    {
      id: 'device_005',
      ownerId: 'user_004',
      name: 'Meta Quest 3',
      category: 'VRゴーグル',
      imageUrl: 'https://scontent-nrt1-2.xx.fbcdn.net/v/t39.8562-6/10000000_1004576920789897_7702821424570855386_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=f537c7&_nc_ohc=aBJJnvbUgTsQ7kNvgEGz-9Q&_nc_oc=Adj1xIlh_cCvgRRTi0rn9m9kYLWCLHj6qHSP3bx5CQg8_9rqrxVa8sW4BbgWD7_8XT0&_nc_zt=14&_nc_ht=scontent-nrt1-2.xx&_nc_gid=AzDsVxMYwHQCEhFl7F6P9Xz&oh=00_AYBHfNWMt6p3YZT7xKZvUqHjBXw5v-DY5p67oWrGpEpDxg&oe=67655A6F',
      dailyRate: 2000,
      status: 'available',
      description: '最新のVRヘッドセット。没入感のあるゲーム体験と優れた解像度。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.6,
      reviewCount: 7,
      createdAt: new Date('2024-12-05').toISOString()
    },
    {
      id: 'device_006',
      ownerId: 'user_003',
      name: 'Bose QuietComfort Earbuds II',
      category: 'ヘッドホン',
      imageUrl: 'https://assets.bose.com/content/dam/cloudassets/Bose_DAM/Web/consumer_electronics/global/products/headphones/qc_earbuds_ii/product_silo_images/QCEB_II_PDP_Ecom-Gallery-B01.png',
      dailyRate: 600,
      status: 'available',
      description: 'コンパクトで高性能なノイズキャンセリングイヤホン。通勤に最適。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.5,
      reviewCount: 9,
      createdAt: new Date('2024-11-25').toISOString()
    },
    {
      id: 'device_007',
      ownerId: 'user_002',
      name: 'GoPro HERO12 Black',
      category: 'カメラ',
      imageUrl: 'https://m.media-amazon.com/images/I/61J1VPdtLaL._AC_SL1500_.jpg',
      dailyRate: 1800,
      status: 'available',
      description: 'アクションカメラの定番。防水性能と5.3K動画撮影に対応。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.7,
      reviewCount: 11,
      createdAt: new Date('2024-10-20').toISOString()
    },
    {
      id: 'device_008',
      ownerId: 'user_001',
      name: 'DJI Mini 4 Pro',
      category: 'ドローン',
      imageUrl: 'https://m.media-amazon.com/images/I/51J1VPdtLaL._AC_SL1500_.jpg',
      dailyRate: 2500,
      status: 'maintenance',
      description: '小型で高性能なドローン。4K動画撮影と障害物回避機能搭載。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.8,
      reviewCount: 6,
      createdAt: new Date('2024-11-01').toISOString()
    },
    {
      id: 'device_009',
      ownerId: 'user_004',
      name: 'Nintendo Switch OLED',
      category: 'ゲーム機',
      imageUrl: 'https://m.media-amazon.com/images/I/61oR9zUhm0L._AC_SL1500_.jpg',
      dailyRate: 1000,
      status: 'available',
      description: '人気のゲーム機。有機ELディスプレイで美しい映像を楽しめます。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.6,
      reviewCount: 14,
      createdAt: new Date('2024-12-10').toISOString()
    },
    {
      id: 'device_010',
      ownerId: 'user_002',
      name: 'Sony α7 IV',
      category: 'カメラ',
      imageUrl: 'https://m.media-amazon.com/images/I/81J1VPdtLaL._AC_SL1500_.jpg',
      dailyRate: 3500,
      status: 'available',
      description: 'フルサイズミラーレス一眼。静止画も動画も高品質に撮影可能。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.9,
      reviewCount: 5,
      createdAt: new Date('2024-10-05').toISOString()
    },
    {
      id: 'device_011',
      ownerId: 'user_003',
      name: 'Audio-Technica ATH-M50x',
      category: 'ヘッドホン',
      imageUrl: 'https://m.media-amazon.com/images/I/71J1VPdtLaL._AC_SL1500_.jpg',
      dailyRate: 500,
      status: 'available',
      description: 'スタジオモニターヘッドホン。原音に忠実な高音質。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.7,
      reviewCount: 13,
      createdAt: new Date('2024-11-15').toISOString()
    },
    {
      id: 'device_012',
      ownerId: 'user_001',
      name: 'Garmin Forerunner 965',
      category: 'スマートウォッチ',
      imageUrl: 'https://m.media-amazon.com/images/I/61J1VPdtLaL._AC_SL1500_.jpg',
      dailyRate: 1400,
      status: 'available',
      description: 'ランニング特化型スマートウォッチ。GPSとトレーニング機能が充実。',
      purchaseLinks: {
        rakuten: 'https://hb.afl.rakuten.co.jp/example',
        amazon: 'https://www.amazon.co.jp/example'
      },
      averageRating: 4.8,
      reviewCount: 7,
      createdAt: new Date('2024-12-15').toISOString()
    }
  ];

  // レビューデータ
  const reviews = [
    {
      id: 'review_001',
      deviceId: 'device_001',
      userId: 'user_002',
      userName: 'cameraMan',
      userAvatar: 'https://i.pravatar.cc/150?img=2',
      rating: 5,
      title: '最高のノイキャン性能！',
      content: '通勤時に使ってみましたが、電車の騒音が完全に消えて感動しました。音質も素晴らしく、長時間つけていても疲れません。',
      experienceDate: '2024-12-18',
      helpful: 5,
      isPurchaser: false,
      createdAt: new Date('2024-12-19').toISOString()
    },
    {
      id: 'review_002',
      deviceId: 'device_001',
      userId: 'user_004',
      userName: 'gameMaster',
      userAvatar: 'https://i.pravatar.cc/150?img=4',
      rating: 4,
      title: '音質は良いが少し重い',
      content: 'ノイズキャンセリング性能は確かに高いです。ただ、長時間使用すると少し重さを感じました。音楽鑑賞には最高です。',
      experienceDate: '2024-12-15',
      helpful: 3,
      isPurchaser: false,
      createdAt: new Date('2024-12-16').toISOString()
    },
    {
      id: 'review_003',
      deviceId: 'device_002',
      userId: 'user_003',
      userName: 'musicFan',
      userAvatar: 'https://i.pravatar.cc/150?img=3',
      rating: 5,
      title: '健康管理が楽になりました',
      content: 'Apple Watchは初めて使いましたが、想像以上に便利でした。睡眠トラッキングや心拍数測定が正確で、健康意識が高まりました。',
      experienceDate: '2024-12-17',
      helpful: 8,
      isPurchaser: true,
      createdAt: new Date('2024-12-18').toISOString()
    },
    {
      id: 'review_004',
      deviceId: 'device_003',
      userId: 'user_001',
      userName: 'techLover',
      userAvatar: 'https://i.pravatar.cc/150?img=1',
      rating: 5,
      title: 'プロレベルの撮影が可能',
      content: '子供の運動会で使用しました。オートフォーカスが素早く、動きの速い被写体もバッチリ撮影できました。画質も文句なしです。',
      experienceDate: '2024-12-10',
      helpful: 6,
      isPurchaser: false,
      createdAt: new Date('2024-12-11').toISOString()
    },
    {
      id: 'review_005',
      deviceId: 'device_005',
      userId: 'user_003',
      userName: 'musicFan',
      userAvatar: 'https://i.pravatar.cc/150?img=3',
      rating: 5,
      title: 'VRの世界に驚愕！',
      content: 'VR初体験でしたが、その没入感に驚きました。ゲームだけでなく、映画鑑賞も新しい体験でした。購入を決めました！',
      experienceDate: '2024-12-16',
      helpful: 4,
      isPurchaser: true,
      createdAt: new Date('2024-12-17').toISOString()
    }
  ];

  // レンタルデータ
  const rentals = [
    {
      id: 'rental_001',
      deviceId: 'device_004',
      renterId: 'user_003',
      ownerId: 'user_001',
      startDate: '2024-12-20',
      endDate: '2024-12-22',
      status: 'active',
      pickupMethod: '対面',
      totalCost: 4500,
      createdAt: new Date('2024-12-18').toISOString()
    },
    {
      id: 'rental_002',
      deviceId: 'device_001',
      renterId: 'user_002',
      ownerId: 'user_003',
      startDate: '2024-12-18',
      endDate: '2024-12-19',
      status: 'returned',
      pickupMethod: '対面',
      totalCost: 1600,
      createdAt: new Date('2024-12-17').toISOString()
    },
    {
      id: 'rental_003',
      deviceId: 'device_005',
      renterId: 'user_003',
      ownerId: 'user_004',
      startDate: '2024-12-25',
      endDate: '2024-12-27',
      status: 'approved',
      pickupMethod: '郵送',
      totalCost: 6000,
      createdAt: new Date('2024-12-19').toISOString()
    }
  ];

  // お気に入りデータ
  const favorites = [
    {
      userId: 'user_001',
      deviceIds: ['device_003', 'device_005', 'device_007']
    },
    {
      userId: 'user_002',
      deviceIds: ['device_001', 'device_002']
    },
    {
      userId: 'user_003',
      deviceIds: ['device_002', 'device_005', 'device_009']
    }
  ];

  // 通知データ
  const notifications = [];

  // データを保存
  saveToStorage(STORAGE_KEYS.USERS, users);
  saveToStorage(STORAGE_KEYS.DEVICES, devices);
  saveToStorage(STORAGE_KEYS.REVIEWS, reviews);
  saveToStorage(STORAGE_KEYS.RENTALS, rentals);
  saveToStorage(STORAGE_KEYS.FAVORITES, favorites);
  saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);

  // デフォルトのログインユーザーを設定
  saveToStorage(STORAGE_KEYS.CURRENT_USER, users[0]);

  console.log('Dummy data initialized successfully!');
}

/**
 * データをリセット（再初期化）
 */
function resetData() {
  clearStorage();
  initializeData();
  showAlert('データをリセットしました。ページをリロードしてください。', 'success');
  setTimeout(() => {
    window.location.reload();
  }, 1500);
}

// ページロード時にデータを初期化
document.addEventListener('DOMContentLoaded', () => {
  initializeData();
});
