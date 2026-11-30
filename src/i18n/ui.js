/**
 * 見出し・ボタン・読み上げ用の説明など、ページの部品の文言（プロフィールや作品の文章は content.js）。
 *
 * - 3つの言語で同じ項目をそろえる（足りない項目があると npm test が失敗する）。
 * - {n} や {title} は、表示するときに数や作品名に置き換わる。
 * - japaneseOnly は、記事の見出しに添える（題名は翻訳しても、記事の中身は日本語なので）。日本語版では空にする。
 */
export const ui = {
  ja: {
    siteDescription: '作って、仲間を集めて、ときどき旅に出る。旅好きな学生エンジニア、yonuのポートフォリオサイトです。',
    personDescription: '旅好きな学生エンジニア',
    ogImageAlt: '乗車券風の枠にドット絵の猫と「yonu」「作って、仲間を集めて、ときどき旅に出る。」「yonu.work」の文字',
    japaneseOnly: '',

    // ヘッダーと目次
    clock: '会津の今の時刻（日本時間）',
    language: '言語',
    toggleTheme: 'テーマを切り替える',
    contents: '目次',
    pageSections: 'ページ内リンク',
    backToTop: 'ページの先頭へ',

    // トップの切符。caption は | の位置でだけ折り返せる（狭い画面用）
    caption: '旅好きな|学生エンジニア',
    catLabel: '{name}のアイコン（押すと顔が変わります）',
    stamp: '入鋏済',
    socialLinks: 'SNSリンク',

    // セクションの見出し（上の英語の小見出しは全言語で同じ）
    profileTitle: '自分について',
    projectsTitle: '作ったもの',
    historyTitle: 'これまでの記録',
    articlesTitle: '記事・発信',
    linksTitle: 'つながり・連絡先',
    mutualLinksTitle: '相互リンク',

    // 自分について
    contributionsAlt: 'yonu33のGitHubコントリビューション',
    languagesLabel: '公開リポジトリの使用言語（コードの量の割合）',

    // 作ったもの
    live: '公開中',
    mainTech: '主な技術',
    viewDetails: '詳細を開く +',
    close: '閉じる',
    imageAlt: '{title}の画面',
    latestCommit: '最新コミット',
    openSite: 'サイトを開く →',
    readArticle: '解説記事 →',
    projectNav: '前後の作品',

    // これまでの記録
    filterByType: '記録の種類で絞り込む',
    all: 'すべて',
    showAllHistory: '過去の履歴をすべて表示 (全{n}件)',
    collapseHistory: '履歴を折りたたむ',

    // 記事・発信
    hatenaBlog: 'はてなブログ',
    articleLists: '各サービスの記事一覧',
    moreArticles: '過去の記事・一覧：',

    // つながり・連絡先、相互リンク
    copy: 'コピー',
    copied: 'コピーしました',
    copyFailed: 'コピーできませんでした',
    copyFailedShort: '失敗しました',
    copyItem: '{label}をコピー',
    linkKitTitle: 'このサイトへのリンク',
    linkKitText: '相互リンク歓迎です。下の情報をご自由にお使いください。アイコンは直リンクOKです。',
    linkKitName: 'サイト名',
    linkKitDescription: '紹介文',
    linkKitIcon: 'アイコン（{format}）',

    // フッター
    visitors: '訪問者数（同じブラウザからは1日1回まで）',

    // 404 ページ
    notFoundMessage: 'この切符は無効です。お探しのページは見つかりませんでした。',
    notFoundReason: 'ページは移動または削除された可能性があります。',
    backToHome: 'トップページへ戻る →',
  },

  en: {
    siteDescription: 'Building things, bringing people together, and traveling now and then. This is the portfolio of yonu, a student engineer who loves to travel.',
    personDescription: 'A student engineer who loves to travel',
    ogImageAlt: 'A card styled like a train ticket, with a pixel-art cat, “yonu”, a tagline in Japanese, and “yonu.work”',
    japaneseOnly: '(in Japanese)',

    clock: 'Current time in Aizu (Japan time)',
    language: 'Language',
    toggleTheme: 'Switch theme',
    contents: 'Contents',
    pageSections: 'Page sections',
    backToTop: 'Back to top',

    caption: 'Student engineer |who loves travel',
    catLabel: "{name}'s icon (its face changes when pressed)",
    stamp: 'PUNCHED',
    socialLinks: 'Social links',

    profileTitle: 'About Me',
    projectsTitle: "Things I've Built",
    historyTitle: 'My Journey',
    articlesTitle: 'Writing',
    linksTitle: 'Get in Touch',
    mutualLinksTitle: 'Mutual Links',

    contributionsAlt: "yonu33's GitHub contributions",
    languagesLabel: 'Languages used in public repositories (share of code)',

    live: 'Live',
    mainTech: 'Main technologies',
    viewDetails: 'View details +',
    close: 'Close',
    imageAlt: 'Screenshot of {title}',
    latestCommit: 'Latest commit',
    openSite: 'Open site →',
    readArticle: 'Article (in Japanese) →',
    projectNav: 'Previous and next projects',

    filterByType: 'Filter by type',
    all: 'All',
    showAllHistory: 'Show all {n} entries',
    collapseHistory: 'Show less',

    hatenaBlog: 'Hatena Blog',
    articleLists: 'Article lists on each site',
    moreArticles: 'More articles:',

    copy: 'Copy',
    copied: 'Copied',
    copyFailed: "Couldn't copy",
    copyFailedShort: 'Failed',
    copyItem: 'Copy: {label}',
    linkKitTitle: 'Link to This Site',
    linkKitText: 'Link exchanges are welcome. Feel free to use the information below. Hotlinking the icon is fine.',
    linkKitName: 'Site name',
    linkKitDescription: 'Description',
    linkKitIcon: 'Icon ({format})',

    visitors: 'Visitors (counted up to once a day per browser)',

    notFoundMessage: 'This ticket is not valid. The page you are looking for could not be found.',
    notFoundReason: 'It may have been moved or deleted.',
    backToHome: 'Back to the top page →',
  },

  ko: {
    siteDescription: '만들고, 사람들을 모으고, 가끔 여행을 떠납니다. 여행을 좋아하는 학생 엔지니어 yonu의 포트폴리오 사이트입니다.',
    personDescription: '여행을 좋아하는 학생 엔지니어',
    ogImageAlt: '승차권 모양의 틀에 도트 그림 고양이와 “yonu”, 일본어 문구, “yonu.work”가 들어간 이미지',
    japaneseOnly: '(일본어)',

    clock: '아이즈의 현재 시각(일본 시간)',
    language: '언어',
    toggleTheme: '테마 전환',
    contents: '목차',
    pageSections: '페이지 내 링크',
    backToTop: '맨 위로',

    caption: '여행을 좋아하는 |학생 엔지니어',
    catLabel: '{name}의 아이콘(누르면 표정이 바뀝니다)',
    stamp: '개표 완료',
    socialLinks: 'SNS 링크',

    profileTitle: '자기소개',
    projectsTitle: '만든 것',
    historyTitle: '지금까지의 기록',
    articlesTitle: '작성한 글',
    linksTitle: 'SNS·연락처',
    mutualLinksTitle: '상호 링크',

    contributionsAlt: 'yonu33의 GitHub 기여 기록',
    languagesLabel: '공개 저장소에서 사용한 언어(코드 양 비율)',

    live: '공개 중',
    mainTech: '주요 기술',
    viewDetails: '자세히 보기 +',
    close: '닫기',
    imageAlt: '{title} 화면',
    latestCommit: '최근 커밋',
    openSite: '사이트 열기 →',
    readArticle: '해설 글(일본어) →',
    projectNav: '이전·다음 작품',

    filterByType: '기록 종류로 보기',
    all: '전체',
    showAllHistory: '지난 기록 모두 보기 (총 {n}건)',
    collapseHistory: '기록 접기',

    hatenaBlog: '하테나 블로그',
    articleLists: '서비스별 글 목록',
    moreArticles: '지난 글 목록:',

    copy: '복사',
    copied: '복사했습니다',
    copyFailed: '복사하지 못했습니다',
    copyFailedShort: '실패했습니다',
    copyItem: '복사: {label}',
    linkKitTitle: '이 사이트 링크 정보',
    linkKitText: '상호 링크를 환영합니다. 아래 정보를 자유롭게 사용하세요. 아이콘은 직접 링크해도 괜찮습니다.',
    linkKitName: '사이트 이름',
    linkKitDescription: '소개글',
    linkKitIcon: '아이콘({format})',

    visitors: '방문자 수(같은 브라우저에서는 하루에 한 번만 집계)',

    notFoundMessage: '이 승차권은 유효하지 않습니다. 찾으시는 페이지가 없습니다.',
    notFoundReason: '페이지가 이동되었거나 삭제되었을 수 있습니다.',
    backToHome: '첫 페이지로 돌아가기 →',
  },
};
