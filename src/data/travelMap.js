/**
 * 日本（47 都道府県）と韓国（17 広域自治体）のドット／タイル風マップの座標定義。
 *
 * - 左側（x = 0..3）が韓国、対馬海峡をはさんで右側（x = 5..17）が日本。
 * - 各エリアはグリッド座標 (x, y) と大きさ (w, h) を持つ（北海道だけ 2×2）。
 * - 旅の記録や訪問エリアの追加は、このファイルではなく src/data/travel.js を編集する。
 */
export const MAP_GRID = { cols: 18, rows: 13 };

/** 表示範囲のプリセット（viewBox を切り替えて日韓全体・日本・韓国を拡大表示する） */
export const MAP_VIEWS = {
  all: { x: 0, y: 0, w: 18, h: 13 },
  jp: { x: 4.5, y: 0, w: 13.5, h: 13 },
  kr: { x: 0, y: 3.5, w: 4.6, h: 7.5 },
};

/**
 * スマホの「日韓」だけ、韓国を日本の左上の空きに移す量（マス）。左端に韓国の場所がいらなくなる分、地図を大きく表示できる。
 * 日本のマスと重ならないことと、日本の表示範囲（MAP_VIEWS.jp）に入ることは npm test で確かめる
 */
export const PHONE_KOREA_SHIFT = { x: 5, y: -4.5 };

export const regions = [
  // ---------- 韓国（17 広域自治体） ----------
  { id: 'kr-incheon', country: 'kr', x: 0, y: 5, short: { ja: '仁川', en: 'ICN', ko: '인천', zh: '仁川' }, name: { ja: '仁川広域市', en: 'Incheon', ko: '인천광역시', zh: '仁川广域市' } },
  { id: 'kr-seoul', country: 'kr', x: 1, y: 5, short: { ja: 'ソウル', en: 'SEL', ko: '서울', zh: '首尔' }, name: { ja: 'ソウル特別市', en: 'Seoul', ko: '서울특별시', zh: '首尔特别市' } },
  { id: 'kr-gyeonggi', country: 'kr', x: 2, y: 5, short: { ja: '京畿', en: 'GG', ko: '경기', zh: '京畿' }, name: { ja: '京畿道', en: 'Gyeonggi', ko: '경기도', zh: '京畿道' } },
  { id: 'kr-gangwon', country: 'kr', x: 3, y: 5, short: { ja: '江原', en: 'GW', ko: '강원', zh: '江原' }, name: { ja: '江原特別自治道', en: 'Gangwon', ko: '강원특별자치도', zh: '江原特别自治道' } },
  { id: 'kr-chungnam', country: 'kr', x: 0, y: 6, short: { ja: '忠南', en: 'CN', ko: '충남', zh: '忠南' }, name: { ja: '忠清南道', en: 'South Chungcheong', ko: '충청남도', zh: '忠清南道' } },
  { id: 'kr-sejong', country: 'kr', x: 1, y: 6, short: { ja: '世宗', en: 'SJ', ko: '세종', zh: '世宗' }, name: { ja: '世宗特別自治市', en: 'Sejong', ko: '세종특별자치시', zh: '世宗特别自治市' } },
  { id: 'kr-chungbuk', country: 'kr', x: 2, y: 6, short: { ja: '忠北', en: 'CB', ko: '충북', zh: '忠北' }, name: { ja: '忠清北道', en: 'North Chungcheong', ko: '충청북도', zh: '忠清北道' } },
  { id: 'kr-gyeongbuk', country: 'kr', x: 3, y: 6, short: { ja: '慶北', en: 'GB', ko: '경북', zh: '庆北' }, name: { ja: '慶尚北道', en: 'North Gyeongsang', ko: '경상북도', zh: '庆尚北道' } },
  { id: 'kr-jeonbuk', country: 'kr', x: 0, y: 7, short: { ja: '全北', en: 'JB', ko: '전북', zh: '全北' }, name: { ja: '全北特別自治道', en: 'Jeonbuk', ko: '전북특별자치도', zh: '全北特别自治道' } },
  { id: 'kr-daejeon', country: 'kr', x: 1, y: 7, short: { ja: '大田', en: 'DJ', ko: '대전', zh: '大田' }, name: { ja: '大田広域市', en: 'Daejeon', ko: '대전광역시', zh: '大田广域市' } },
  { id: 'kr-daegu', country: 'kr', x: 2, y: 7, short: { ja: '大邱', en: 'DG', ko: '대구', zh: '大邱' }, name: { ja: '大邱広域市', en: 'Daegu', ko: '대구광역시', zh: '大邱广域市' } },
  { id: 'kr-ulsan', country: 'kr', x: 3, y: 7, short: { ja: '蔚山', en: 'US', ko: '울산', zh: '蔚山' }, name: { ja: '蔚山広域市', en: 'Ulsan', ko: '울산광역시', zh: '蔚山广域市' } },
  { id: 'kr-gwangju', country: 'kr', x: 0, y: 8, short: { ja: '光州', en: 'GJ', ko: '광주', zh: '光州' }, name: { ja: '光州広域市', en: 'Gwangju', ko: '광주광역시', zh: '光州广域市' } },
  { id: 'kr-jeonnam', country: 'kr', x: 1, y: 8, short: { ja: '全南', en: 'JN', ko: '전남', zh: '全南' }, name: { ja: '全羅南道', en: 'South Jeolla', ko: '전라남도', zh: '全罗南道' } },
  { id: 'kr-gyeongnam', country: 'kr', x: 2, y: 8, short: { ja: '慶南', en: 'GN', ko: '경남', zh: '庆南' }, name: { ja: '慶尚南道', en: 'South Gyeongsang', ko: '경상남도', zh: '庆尚南道' } },
  { id: 'kr-busan', country: 'kr', x: 3, y: 8, short: { ja: '釜山', en: 'BS', ko: '부산', zh: '釜山' }, name: { ja: '釜山広域市', en: 'Busan', ko: '부산광역시', zh: '釜山广域市' } },
  { id: 'kr-jeju', country: 'kr', x: 1, y: 10, short: { ja: '済州', en: 'JJ', ko: '제주', zh: '济州' }, name: { ja: '済州特別自治道', en: 'Jeju', ko: '제주특별자치도', zh: '济州特别自治道' } },

  // ---------- 日本（47 都道府県） ----------
  { id: 'jp-hokkaido', country: 'jp', x: 16, y: 0, w: 2, h: 2, short: { ja: '北海道', en: 'HKD', ko: '홋카이도', zh: '北海道' }, name: { ja: '北海道', en: 'Hokkaido', ko: '홋카이도', zh: '北海道' } },
  { id: 'jp-aomori', country: 'jp', x: 16, y: 2, short: { ja: '青森', en: 'AO', ko: '아오모리', zh: '青森' }, name: { ja: '青森県', en: 'Aomori', ko: '아오모리현', zh: '青森县' } },
  { id: 'jp-akita', country: 'jp', x: 15, y: 3, short: { ja: '秋田', en: 'AK', ko: '아키타', zh: '秋田' }, name: { ja: '秋田県', en: 'Akita', ko: '아키타현', zh: '秋田县' } },
  { id: 'jp-iwate', country: 'jp', x: 16, y: 3, short: { ja: '岩手', en: 'IW', ko: '이와테', zh: '岩手' }, name: { ja: '岩手県', en: 'Iwate', ko: '이와테현', zh: '岩手县' } },
  { id: 'jp-yamagata', country: 'jp', x: 15, y: 4, short: { ja: '山形', en: 'YG', ko: '야마가타', zh: '山形' }, name: { ja: '山形県', en: 'Yamagata', ko: '야마가타현', zh: '山形县' } },
  { id: 'jp-miyagi', country: 'jp', x: 16, y: 4, short: { ja: '宮城', en: 'MG', ko: '미야기', zh: '宫城' }, name: { ja: '宮城県', en: 'Miyagi', ko: '미야기현', zh: '宫城县' } },
  { id: 'jp-niigata', country: 'jp', x: 15, y: 5, short: { ja: '新潟', en: 'NI', ko: '니가타', zh: '新潟' }, name: { ja: '新潟県', en: 'Niigata', ko: '니가타현', zh: '新潟县' } },
  { id: 'jp-fukushima', country: 'jp', x: 16, y: 5, short: { ja: '福島', en: 'FS', ko: '후쿠시마', zh: '福岛' }, name: { ja: '福島県', en: 'Fukushima', ko: '후쿠시마현', zh: '福岛县' } },

  { id: 'jp-ishikawa', country: 'jp', x: 12, y: 6, short: { ja: '石川', en: 'IS', ko: '이시카와', zh: '石川' }, name: { ja: '石川県', en: 'Ishikawa', ko: '이시카와현', zh: '石川县' } },
  { id: 'jp-toyama', country: 'jp', x: 13, y: 6, short: { ja: '富山', en: 'TY', ko: '도야마', zh: '富山' }, name: { ja: '富山県', en: 'Toyama', ko: '도야마현', zh: '富山县' } },
  { id: 'jp-nagano', country: 'jp', x: 14, y: 6, short: { ja: '長野', en: 'NN', ko: '나가노', zh: '长野' }, name: { ja: '長野県', en: 'Nagano', ko: '나가노현', zh: '长野县' } },
  { id: 'jp-gunma', country: 'jp', x: 15, y: 6, short: { ja: '群馬', en: 'GM', ko: '군마', zh: '群马' }, name: { ja: '群馬県', en: 'Gunma', ko: '군마현', zh: '群马县' } },
  { id: 'jp-tochigi', country: 'jp', x: 16, y: 6, short: { ja: '栃木', en: 'TC', ko: '도치기', zh: '枥木' }, name: { ja: '栃木県', en: 'Tochigi', ko: '도치기현', zh: '枥木县' } },
  { id: 'jp-ibaraki', country: 'jp', x: 17, y: 6, short: { ja: '茨城', en: 'IB', ko: '이바라키', zh: '茨城' }, name: { ja: '茨城県', en: 'Ibaraki', ko: '이바라키현', zh: '茨城县' } },

  { id: 'jp-shimane', country: 'jp', x: 8, y: 7, short: { ja: '島根', en: 'SM', ko: '시마네', zh: '岛根' }, name: { ja: '島根県', en: 'Shimane', ko: '시마네현', zh: '岛根县' } },
  { id: 'jp-tottori', country: 'jp', x: 9, y: 7, short: { ja: '鳥取', en: 'TT', ko: '돗토리', zh: '鸟取' }, name: { ja: '鳥取県', en: 'Tottori', ko: '돗토리현', zh: '鸟取县' } },
  { id: 'jp-hyogo', country: 'jp', x: 10, y: 7, short: { ja: '兵庫', en: 'HG', ko: '효고', zh: '兵库' }, name: { ja: '兵庫県', en: 'Hyogo', ko: '효고현', zh: '兵库县' } },
  { id: 'jp-kyoto', country: 'jp', x: 11, y: 7, short: { ja: '京都', en: 'KY', ko: '교토', zh: '京都' }, name: { ja: '京都府', en: 'Kyoto', ko: '교토부', zh: '京都府' } },
  { id: 'jp-fukui', country: 'jp', x: 12, y: 7, short: { ja: '福井', en: 'FI', ko: '후쿠이', zh: '福井' }, name: { ja: '福井県', en: 'Fukui', ko: '후쿠이현', zh: '福井县' } },
  { id: 'jp-gifu', country: 'jp', x: 13, y: 7, short: { ja: '岐阜', en: 'GF', ko: '기후', zh: '岐阜' }, name: { ja: '岐阜県', en: 'Gifu', ko: '기후현', zh: '岐阜县' } },
  { id: 'jp-yamanashi', country: 'jp', x: 14, y: 7, short: { ja: '山梨', en: 'YN', ko: '야마나시', zh: '山梨' }, name: { ja: '山梨県', en: 'Yamanashi', ko: '야마나시현', zh: '山梨县' } },
  { id: 'jp-saitama', country: 'jp', x: 15, y: 7, short: { ja: '埼玉', en: 'ST', ko: '사이타마', zh: '埼玉' }, name: { ja: '埼玉県', en: 'Saitama', ko: '사이타마현', zh: '埼玉县' } },
  { id: 'jp-tokyo', country: 'jp', x: 16, y: 7, short: { ja: '東京', en: 'TK', ko: '도쿄', zh: '东京' }, name: { ja: '東京都', en: 'Tokyo', ko: '도쿄도', zh: '东京都' } },
  { id: 'jp-chiba', country: 'jp', x: 17, y: 7, short: { ja: '千葉', en: 'CB', ko: '지바', zh: '千叶' }, name: { ja: '千葉県', en: 'Chiba', ko: '지바현', zh: '千叶县' } },

  { id: 'jp-yamaguchi', country: 'jp', x: 7, y: 8, short: { ja: '山口', en: 'YC', ko: '야마구치', zh: '山口' }, name: { ja: '山口県', en: 'Yamaguchi', ko: '야마구치현', zh: '山口县' } },
  { id: 'jp-hiroshima', country: 'jp', x: 8, y: 8, short: { ja: '広島', en: 'HS', ko: '히로시마', zh: '广岛' }, name: { ja: '広島県', en: 'Hiroshima', ko: '히로시마현', zh: '广岛县' } },
  { id: 'jp-okayama', country: 'jp', x: 9, y: 8, short: { ja: '岡山', en: 'OK', ko: '오카야마', zh: '冈山' }, name: { ja: '岡山県', en: 'Okayama', ko: '오카야마현', zh: '冈山县' } },
  { id: 'jp-osaka', country: 'jp', x: 10, y: 8, short: { ja: '大阪', en: 'OS', ko: '오사카', zh: '大阪' }, name: { ja: '大阪府', en: 'Osaka', ko: '오사카부', zh: '大阪府' } },
  { id: 'jp-nara', country: 'jp', x: 11, y: 8, short: { ja: '奈良', en: 'NR', ko: '나라', zh: '奈良' }, name: { ja: '奈良県', en: 'Nara', ko: '나라현', zh: '奈良县' } },
  { id: 'jp-shiga', country: 'jp', x: 12, y: 8, short: { ja: '滋賀', en: 'SG', ko: '시가', zh: '滋贺' }, name: { ja: '滋賀県', en: 'Shiga', ko: '시가현', zh: '滋贺县' } },
  { id: 'jp-mie', country: 'jp', x: 13, y: 8, short: { ja: '三重', en: 'ME', ko: '미에', zh: '三重' }, name: { ja: '三重県', en: 'Mie', ko: '미에현', zh: '三重县' } },
  { id: 'jp-aichi', country: 'jp', x: 14, y: 8, short: { ja: '愛知', en: 'AI', ko: '아이치', zh: '爱知' }, name: { ja: '愛知県', en: 'Aichi', ko: '아이치현', zh: '爱知县' } },
  { id: 'jp-shizuoka', country: 'jp', x: 15, y: 8, short: { ja: '静岡', en: 'SZ', ko: '시즈오카', zh: '静冈' }, name: { ja: '静岡県', en: 'Shizuoka', ko: '시즈오카현', zh: '静冈县' } },
  { id: 'jp-kanagawa', country: 'jp', x: 16, y: 8, short: { ja: '神奈川', en: 'KN', ko: '가나가와', zh: '神奈川' }, name: { ja: '神奈川県', en: 'Kanagawa', ko: '가나가와현', zh: '神奈川县' } },

  { id: 'jp-wakayama', country: 'jp', x: 10, y: 9, short: { ja: '和歌', en: 'WK', ko: '와카야마', zh: '和歌' }, name: { ja: '和歌山県', en: 'Wakayama', ko: '와카야마현', zh: '和歌山县' } },

  { id: 'jp-ehime', country: 'jp', x: 8, y: 10, short: { ja: '愛媛', en: 'EH', ko: '에히메', zh: '爱媛' }, name: { ja: '愛媛県', en: 'Ehime', ko: '에히메현', zh: '爱媛县' } },
  { id: 'jp-kagawa', country: 'jp', x: 9, y: 10, short: { ja: '香川', en: 'KG', ko: '가가와', zh: '香川' }, name: { ja: '香川県', en: 'Kagawa', ko: '가가와현', zh: '香川县' } },
  { id: 'jp-kochi', country: 'jp', x: 8, y: 11, short: { ja: '高知', en: 'KC', ko: '고치', zh: '高知' }, name: { ja: '高知県', en: 'Kochi', ko: '고치현', zh: '高知县' } },
  { id: 'jp-tokushima', country: 'jp', x: 9, y: 11, short: { ja: '徳島', en: 'TS', ko: '도쿠시마', zh: '德岛' }, name: { ja: '徳島県', en: 'Tokushima', ko: '도쿠시마현', zh: '德岛县' } },

  { id: 'jp-saga', country: 'jp', x: 5, y: 9, short: { ja: '佐賀', en: 'SA', ko: '사가', zh: '佐贺' }, name: { ja: '佐賀県', en: 'Saga', ko: '사가현', zh: '佐贺县' } },
  { id: 'jp-fukuoka', country: 'jp', x: 6, y: 9, short: { ja: '福岡', en: 'FK', ko: '후쿠오카', zh: '福冈' }, name: { ja: '福岡県', en: 'Fukuoka', ko: '후쿠오카현', zh: '福冈县' } },
  { id: 'jp-nagasaki', country: 'jp', x: 5, y: 10, short: { ja: '長崎', en: 'NS', ko: '나가사키', zh: '长崎' }, name: { ja: '長崎県', en: 'Nagasaki', ko: '나가사키현', zh: '长崎县' } },
  { id: 'jp-kumamoto', country: 'jp', x: 6, y: 10, short: { ja: '熊本', en: 'KM', ko: '구마모토', zh: '熊本' }, name: { ja: '熊本県', en: 'Kumamoto', ko: '구마모토현', zh: '熊本县' } },
  { id: 'jp-oita', country: 'jp', x: 7, y: 10, short: { ja: '大分', en: 'OT', ko: '오이타', zh: '大分' }, name: { ja: '大分県', en: 'Oita', ko: '오이타현', zh: '大分县' } },
  { id: 'jp-kagoshima', country: 'jp', x: 6, y: 11, short: { ja: '鹿児', en: 'KS', ko: '가고시마', zh: '鹿儿' }, name: { ja: '鹿児島県', en: 'Kagoshima', ko: '가고시마현', zh: '鹿儿岛县' } },
  { id: 'jp-miyazaki', country: 'jp', x: 7, y: 11, short: { ja: '宮崎', en: 'MZ', ko: '미야자키', zh: '宫崎' }, name: { ja: '宮崎県', en: 'Miyazaki', ko: '미야자키현', zh: '宫崎县' } },
  { id: 'jp-okinawa', country: 'jp', x: 5, y: 12, short: { ja: '沖縄', en: 'ON', ko: '오키나와', zh: '冲绳' }, name: { ja: '沖縄県', en: 'Okinawa', ko: '오키나와현', zh: '冲绳县' } },
];

export const regionById = new Map(regions.map((region) => [region.id, region]));
