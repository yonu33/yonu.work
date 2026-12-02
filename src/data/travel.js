/**
 * 足跡マップ（/travel/）に表示する経県値・訪問メモ・旅の記録。
 *
 * - エリア ID は src/data/travelMap.js（日本 jp-* / 韓国 kr-*）から選ぶ。
 * - regionLevels は 0〜5 の 6 段階（経県値）：
 *     5: 居住（住んだ） / 4: 宿泊（泊まった） / 3: 訪問（歩いた） /
 *     2: 接地（降り立った） / 1: 通過（通過した） / 0: 未踏（書いていない地域）
 * - trips の stops に含まれる地域は、regionLevels に未記入なら自動で 3（訪問）として扱う。
 * - stops は訪れた順に書く（同じ場所に戻ったら、もう一度書く）。地図の番号は、同じ地域が続くところを 1 つと数える。
 *   同じ地域に何度も行った旅では、番号を 1 つのピンに「1·4·9」のように並べる。
 * - transfers（省略可）は日ごとの乗換駅。カードに折りたたんで表示し、地図の線もその地域を順に通る。
 *   前日の最後と同じ駅は、次の日の最初には書かない。
 *   乗り換えただけの地域を「訪問」にしないため、regionLevels には反映しない。
 * - 新しい旅や訪問地を足したら `npm test` で ID の誤字や翻訳漏れを確認できる。
 */

/** 各地域の訪問レベル（1〜5）。書いていない地域は 0（未踏）または trips から自動判定 */
export const regionLevels = {
  // 日本（生涯経県値 104 点）
  // 5: 居住（3 県 = 15 点）
  'jp-iwate': 5,
  'jp-miyagi': 5,
  'jp-fukushima': 5,
  // 4: 宿泊（15 都府県 = 60 点）
  'jp-niigata': 4,
  'jp-ibaraki': 4,
  'jp-gunma': 4,
  'jp-saitama': 4,
  'jp-chiba': 4,
  'jp-tokyo': 4,
  'jp-kanagawa': 4,
  'jp-shizuoka': 4,
  'jp-kyoto': 4,
  'jp-osaka': 4,
  'jp-hyogo': 4,
  'jp-nara': 4,
  'jp-ehime': 4,
  'jp-fukuoka': 4,
  'jp-oita': 4, // 臼杵から八幡浜への夜行フェリーで寝たので宿泊
  // 3: 訪問（8 県 = 24 点）
  'jp-akita': 3,
  'jp-yamagata': 3,
  'jp-tochigi': 3,
  'jp-shiga': 3,
  'jp-okayama': 3,
  'jp-hiroshima': 3,
  'jp-yamaguchi': 3,
  'jp-kagawa': 3,
  // 2: 接地（2 県 = 4 点）
  'jp-gifu': 2,
  'jp-aichi': 2,
  // 1: 通過（1 県 = 1 点）
  'jp-mie': 1,

  // 韓国（trips に登場する地域は自動でも 3 以上になる。宿泊などに分けたいときはここで 4 等を指定）
  // 4: 宿泊
  'kr-seoul': 4,
  'kr-busan': 4,
  'kr-jeonbuk': 4, // 全州・益山
  'kr-gyeonggi': 4, // 坡州・東灘
  'kr-incheon': 4, // 2025 年はホテルに泊まっただけ、2026 年は最終日に空港で泊まった
  // 3: 訪問
  'kr-daejeon': 3,
  'kr-gwangju': 3,
  // 1: 通過（ソウル↔釜山の KTX（新慶州・蔚山経由）、ソウル→全州の高速バス、全州↔光州で通った道）
  // 世宗は、通ったか確かめられなかったので入れていない
  'kr-chungnam': 1,
  'kr-chungbuk': 1,
  'kr-gyeongbuk': 1,
  'kr-daegu': 1,
  'kr-ulsan': 1,
  'kr-gyeongnam': 1,
  'kr-jeonnam': 1, // 光州は、まわりを全羅南道に囲まれている
};

/** 地域ごとの補足メモ（都市名や説明を出したい地域だけ書く） */
export const regionNotes = [
  {
    region: 'jp-miyagi',
    city: { ja: '仙台', en: 'Sendai', ko: '센다이' },
    note: { ja: '出身地（FROM: SENDAI）', en: 'Hometown (FROM: SENDAI)', ko: '출신지 (FROM: SENDAI)' },
  },
  {
    region: 'jp-fukushima',
    city: { ja: '会津若松', en: 'Aizu-Wakamatsu', ko: '아이즈와카마츠' },
    note: { ja: '会津大学の拠点（VIA: AIZU）', en: 'Base at the University of Aizu (VIA: AIZU)', ko: '아이즈대학 거점 (VIA: AIZU)' },
  },
  {
    region: 'jp-tokyo',
    city: { ja: '東京', en: 'Tokyo', ko: '도쿄' },
    note: {
      ja: 'GDGoC Japan Hackathon 2026 Grand Finalスタッフ参加・コミックマーケット108参加など',
      en: 'GDGoC Japan Hackathon 2026 Grand Final staff, Comic Market 108, and more',
      ko: 'GDGoC Japan Hackathon 2026 Grand Final 스태프, 코믹마켓 108 참가 등',
    },
  },
];

/** 旅ごとのルートと記録。新しい旅を上に足すと新しい順に並ぶ */
export const trips = [
  {
    id: 'korea-2026-summer',
    date: '2026.08.28 - 09.08',
    area: 'kr',
    title: {
      ja: '韓国12日間',
      en: '12 Days in South Korea',
      ko: '한국 12일 여행',
    },
    summary: {
      ja: 'ソウル・釜山・全羅・忠清など、韓国各地をめぐった12日間の旅。',
      en: 'A 12-day trip around South Korea, including Seoul, Busan, Jeolla, and Chungcheong.',
      ko: '서울·부산·전라·충청 등 한국 각지를 둘러본 12일간의 여행.',
    },
    stops: [
      { region: 'kr-incheon', name: { ja: '仁川空港', en: 'Incheon Airport', ko: '인천공항' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-gyeonggi', name: { ja: '義王', en: 'Uiwang', ko: '의왕' } },
      { region: 'kr-gyeonggi', name: { ja: '水原', en: 'Suwon', ko: '수원' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-busan', name: { ja: '釜山', en: 'Busan', ko: '부산' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-jeonbuk', name: { ja: '全州', en: 'Jeonju', ko: '전주' } },
      { region: 'kr-gwangju', name: { ja: '光州', en: 'Gwangju', ko: '광주' } },
      { region: 'kr-jeonbuk', name: { ja: '全州', en: 'Jeonju', ko: '전주' } },
      { region: 'kr-jeonbuk', name: { ja: '益山', en: 'Iksan', ko: '익산' } },
      { region: 'kr-jeonbuk', name: { ja: '群山', en: 'Gunsan', ko: '군산' } },
      { region: 'kr-jeonbuk', name: { ja: '益山', en: 'Iksan', ko: '익산' } },
      { region: 'kr-daejeon', name: { ja: '大田', en: 'Daejeon', ko: '대전' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-incheon', name: { ja: '仁川空港', en: 'Incheon Airport', ko: '인천공항' } },
    ],
  },
  {
    id: 'seishun18-2026-spring',
    date: '2026.03.07 - 03.11',
    area: 'jp',
    shortTitle: {
      ja: '青春18きっぷ5日間',
      en: 'Seishun 18 Kippu (5d)',
      ko: '청춘 18 티켓 5일',
    },
    title: {
      ja: '青春18きっぷ5日間（会津若松→別府→仙台）',
      en: '5-Day Seishun 18 Kippu Rail Trip (Aizu → Beppu → Sendai)',
      ko: '청춘 18 티켓 5일 철도 여행 (아이즈와카마츠→벳푸→센다이)',
    },
    summary: {
      ja: '会津若松から普通列車で九州の別府を回り、5日かけて仙台へ帰った、大掛かりな帰省（臼杵→八幡浜だけフェリー）。',
      en: 'An elaborate trip home: five days of local trains from Aizu-Wakamatsu to Sendai by way of Beppu in Kyushu, plus one ferry from Usuki to Yawatahama.',
      ko: '아이즈와카마츠에서 보통열차를 타고 규슈 벳푸까지 갔다가, 5일 만에 센다이로 돌아간 거창한 귀향길(우스키→야와타하마 구간만 페리).',
    },
    // 出発地・滞在地・到着地（乗り換えただけの駅は、下の transfers に書く）。別府は泊まっていないが、この旅で一番長くいた
    stops: [
      { region: 'jp-fukushima', name: { ja: '会津若松', en: 'Aizu-Wakamatsu', ko: '아이즈와카마츠' } },
      { region: 'jp-hyogo', name: { ja: '姫路', en: 'Himeji', ko: '히메지' } },
      { region: 'jp-fukuoka', name: { ja: '博多', en: 'Hakata', ko: '하카타' } },
      { region: 'jp-oita', name: { ja: '別府', en: 'Beppu', ko: '벳푸' } },
      { region: 'jp-ehime', name: { ja: '八幡浜', en: 'Yawatahama', ko: '야와타하마' } },
      { region: 'jp-shizuoka', name: { ja: '浜松', en: 'Hamamatsu', ko: '하마마츠' } },
      { region: 'jp-miyagi', name: { ja: '仙台', en: 'Sendai', ko: '센다이' } },
    ],
    transfers: [
      {
        date: '03.07',
        stations: [
          { region: 'jp-fukushima', name: { ja: '会津若松', en: 'Aizu-Wakamatsu', ko: '아이즈와카마츠' } },
          { region: 'jp-fukushima', name: { ja: '郡山', en: 'Koriyama', ko: '고리야마' } },
          { region: 'jp-fukushima', name: { ja: '新白河', en: 'Shin-Shirakawa', ko: '신시라카와' } },
          { region: 'jp-tochigi', name: { ja: '黒磯', en: 'Kuroiso', ko: '구로이소' } },
          { region: 'jp-tochigi', name: { ja: '宇都宮', en: 'Utsunomiya', ko: '우츠노미야' } },
          { region: 'jp-kanagawa', name: { ja: '平塚', en: 'Hiratsuka', ko: '히라츠카' } },
          { region: 'jp-shizuoka', name: { ja: '熱海', en: 'Atami', ko: '아타미' } },
          { region: 'jp-shizuoka', name: { ja: '静岡', en: 'Shizuoka', ko: '시즈오카' } },
          { region: 'jp-shizuoka', name: { ja: '浜松', en: 'Hamamatsu', ko: '하마마츠' } },
          { region: 'jp-aichi', name: { ja: '豊橋', en: 'Toyohashi', ko: '도요하시' } },
          { region: 'jp-shiga', name: { ja: '米原', en: 'Maibara', ko: '마이바라' } },
          { region: 'jp-hyogo', name: { ja: '姫路', en: 'Himeji', ko: '히메지' } },
        ],
      },
      {
        date: '03.08',
        stations: [
          { region: 'jp-hyogo', name: { ja: '播州赤穂', en: 'Banshu-Ako', ko: '반슈아코' } },
          { region: 'jp-okayama', name: { ja: '岡山', en: 'Okayama', ko: '오카야마' } },
          { region: 'jp-hiroshima', name: { ja: '三原', en: 'Mihara', ko: '미하라' } },
          { region: 'jp-hiroshima', name: { ja: '大野浦', en: 'Onoura', ko: '오노우라' } },
          { region: 'jp-yamaguchi', name: { ja: '岩国', en: 'Iwakuni', ko: '이와쿠니' } },
          { region: 'jp-yamaguchi', name: { ja: '下関', en: 'Shimonoseki', ko: '시모노세키' } },
          { region: 'jp-fukuoka', name: { ja: '門司', en: 'Moji', ko: '모지' } },
          { region: 'jp-fukuoka', name: { ja: '博多', en: 'Hakata', ko: '하카타' } },
        ],
      },
      {
        date: '03.09',
        stations: [
          { region: 'jp-fukuoka', name: { ja: '南福岡', en: 'Minami-Fukuoka', ko: '미나미후쿠오카' } },
          { region: 'jp-fukuoka', name: { ja: '水城', en: 'Mizuki', ko: '미즈키' } },
          { region: 'jp-fukuoka', name: { ja: '竹下', en: 'Takeshita', ko: '다케시타' } },
          { region: 'jp-fukuoka', name: { ja: '小倉', en: 'Kokura', ko: '고쿠라' } },
          { region: 'jp-oita', name: { ja: '中津', en: 'Nakatsu', ko: '나카츠' } },
          { region: 'jp-oita', name: { ja: '別府', en: 'Beppu', ko: '벳푸' } },
          { region: 'jp-oita', name: { ja: '大分', en: 'Oita', ko: '오이타' } },
          { region: 'jp-oita', name: { ja: '臼杵', en: 'Usuki', ko: '우스키' } },
          { region: 'jp-oita', name: { ja: '臼杵港（フェリー）', en: 'Usuki Port (ferry)', ko: '우스키항(페리)' } },
        ],
      },
      {
        date: '03.10',
        stations: [
          { region: 'jp-ehime', name: { ja: '八幡浜', en: 'Yawatahama', ko: '야와타하마' } },
          { region: 'jp-ehime', name: { ja: '伊予市', en: 'Iyoshi', ko: '이요시' } },
          { region: 'jp-ehime', name: { ja: '伊予西条', en: 'Iyo-Saijo', ko: '이요사이조' } },
          { region: 'jp-kagawa', name: { ja: '高松', en: 'Takamatsu', ko: '다카마츠' } },
          { region: 'jp-okayama', name: { ja: '岡山', en: 'Okayama', ko: '오카야마' } },
          { region: 'jp-hyogo', name: { ja: '姫路', en: 'Himeji', ko: '히메지' } },
          { region: 'jp-shiga', name: { ja: '米原', en: 'Maibara', ko: '마이바라' } },
          { region: 'jp-gifu', name: { ja: '大垣', en: 'Ogaki', ko: '오가키' } },
          { region: 'jp-shizuoka', name: { ja: '浜松', en: 'Hamamatsu', ko: '하마마츠' } },
        ],
      },
      {
        date: '03.11',
        stations: [
          { region: 'jp-shizuoka', name: { ja: '沼津', en: 'Numazu', ko: '누마즈' } },
          { region: 'jp-tokyo', name: { ja: '品川', en: 'Shinagawa', ko: '시나가와' } },
          { region: 'jp-ibaraki', name: { ja: '水戸', en: 'Mito', ko: '미토' } },
          { region: 'jp-fukushima', name: { ja: '原ノ町', en: 'Haranomachi', ko: '하라노마치' } },
          { region: 'jp-miyagi', name: { ja: '仙台', en: 'Sendai', ko: '센다이' } },
        ],
      },
    ],
  },
  {
    id: 'korea-2025-autumn',
    date: '2025.09.11 - 09.18',
    area: 'kr',
    title: {
      ja: '韓国8日間',
      en: '8 Days in South Korea',
      ko: '한국 8일 여행',
    },
    summary: {
      ja: 'ソウル・京畿エリア（金浦・坡州・東灘）と釜山をめぐり、仁川にも泊まった、初の海外旅行。',
      en: 'First trip abroad: 8 days around Seoul, Gyeonggi (Gimpo, Paju, Dongtan), and Busan, plus a hotel stay in Incheon.',
      ko: '서울·경기 지역(김포·파주·동탄)과 부산을 둘러보고, 인천에서도 묵은 8일간의 첫 해외여행.',
    },
    stops: [
      { region: 'kr-incheon', name: { ja: '仁川空港', en: 'Incheon Airport', ko: '인천공항' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-gyeonggi', name: { ja: '金浦', en: 'Gimpo', ko: '김포' } },
      { region: 'kr-gyeonggi', name: { ja: '坡州', en: 'Paju', ko: '파주' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-busan', name: { ja: '釜山', en: 'Busan', ko: '부산' } },
      { region: 'kr-gyeonggi', name: { ja: '東灘', en: 'Dongtan', ko: '동탄' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-incheon', name: { ja: '仁川', en: 'Incheon', ko: '인천' } },
    ],
  },
];
