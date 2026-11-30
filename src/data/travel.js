/**
 * 足跡マップ（/travel/）に表示する経県値・訪問メモ・旅の記録。
 *
 * - エリア ID は src/data/travelMap.js（日本 jp-* / 韓国 kr-*）から選ぶ。
 * - regionLevels は 0〜5 の 6 段階（経県値）：
 *     5: 居住（住んだ） / 4: 宿泊（泊まった） / 3: 訪問（歩いた） /
 *     2: 接地（降り立った） / 1: 通過（通過した） / 0: 未踏（書いていない地域）
 * - trips の stops に含まれる地域は、regionLevels に未記入なら自動で 3（訪問）として扱う。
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
  'jp-oita': 4,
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
  'kr-incheon': 3,
  'kr-seoul': 3,
  'kr-gyeonggi': 3,
  'kr-daejeon': 3,
  'kr-jeonbuk': 3,
  'kr-gwangju': 3,
  'kr-busan': 3,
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
    city: { ja: '会津若松', en: 'Aizu-Wakamatsu', ko: '아이즈와카마쓰' },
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
      ja: 'ソウルから首都圏・忠清・全羅・釜山まで各地をめぐった12日間の旅。',
      en: 'A 12-day trip traveling across South Korea from Seoul through Chungcheong, Jeolla, and Busan.',
      ko: '서울에서 수도권·충청·전라·부산까지 각지를 둘러본 12일간의 여행.',
    },
    stops: [
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-gyeonggi', name: { ja: '義王', en: 'Uiwang', ko: '의왕' } },
      { region: 'kr-daejeon', name: { ja: '大田', en: 'Daejeon', ko: '대전' } },
      { region: 'kr-jeonbuk', name: { ja: '益山・群山・全州', en: 'Iksan / Gunsan / Jeonju', ko: '익산·군산·전주' } },
      { region: 'kr-gwangju', name: { ja: '光州', en: 'Gwangju', ko: '광주' } },
      { region: 'kr-busan', name: { ja: '釜山', en: 'Busan', ko: '부산' } },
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
      ko: '청춘 18 티켓 5일 철도 여행 (아이즈와카마쓰→벳푸→센다이)',
    },
    summary: {
      ja: '会津若松から普通列車とフェリーをつないで九州の別府まで往復し、5日間で仙台へ戻った鉄道旅。',
      en: 'A five-day local-train and ferry loop from Aizu-Wakamatsu to Beppu in Kyushu and back to Sendai.',
      ko: '아이즈와카마쓰에서 보통열차와 페리를 이어 타고 규슈 벳푸까지 다녀와 5일 만에 센다이로 돌아온 철도 여행.',
    },
    stops: [
      { region: 'jp-fukushima', name: { ja: '会津若松', en: 'Aizu-Wakamatsu', ko: '아이즈와카마쓰' } },
      { region: 'jp-hyogo', name: { ja: '姫路', en: 'Himeji', ko: '히메지' } },
      { region: 'jp-fukuoka', name: { ja: '博多', en: 'Hakata', ko: '하카타' } },
      { region: 'jp-oita', name: { ja: '別府', en: 'Beppu', ko: '벳푸' } },
      { region: 'jp-ehime', name: { ja: '八幡浜', en: 'Yawatahama', ko: '야와타하마' } },
      { region: 'jp-shizuoka', name: { ja: '浜松', en: 'Hamamatsu', ko: '하마마쓰' } },
      { region: 'jp-miyagi', name: { ja: '仙台', en: 'Sendai', ko: '센다이' } },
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
      ja: 'ソウル・仁川・京畿エリア（金浦・坡州・東灘）と釜山をめぐった8日間の滞在。',
      en: 'An 8-day stay visiting Seoul, Incheon, Gyeonggi (Gimpo, Paju, Dongtan), and Busan.',
      ko: '서울·인천·경기 지역(김포·파주·동탄)과 부산을 둘러본 8일간의 체류.',
    },
    stops: [
      { region: 'kr-incheon', name: { ja: '仁川', en: 'Incheon', ko: '인천' } },
      { region: 'kr-seoul', name: { ja: 'ソウル', en: 'Seoul', ko: '서울' } },
      { region: 'kr-gyeonggi', name: { ja: '金浦・坡州・東灘', en: 'Gimpo / Paju / Dongtan', ko: '김포·파주·동탄' } },
      { region: 'kr-busan', name: { ja: '釜山', en: 'Busan', ko: '부산' } },
    ],
  },
];
