// ===== 投票アプリの設定 =====
// Google Apps Script(vote/apps-script.gs)を「ウェブアプリ」としてデプロイしたときの URL を
// 下の "" の中に貼り付けてください。例:
//   window.VOTE_API_URL = "https://script.google.com/macros/s/XXXXXXXX/exec";
//
// 空のままだと「テストモード」になり、投票はこの端末の中だけに保存されます
// (みんなの投票は集まりません)。
window.VOTE_API_URL = "";

// 候補者(順番もこのとおりに表示されます)
// ※ ここを変えたら apps-script.gs の CANDIDATES も同じに変えてください。
window.VOTE_CANDIDATES = ["野口", "八幡", "武藤", "小川", "ゲスト"];

// 画面上部に出るタイトル
window.VOTE_TITLE = "だれに投票する?";
