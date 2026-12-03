/**
 * 投票アプリの保存先(Google Apps Script)
 *
 * 使い方(1回だけ):
 *   1. Google スプレッドシートを新しく作る
 *   2. メニュー「拡張機能」→「Apps Script」を開き、このファイルの中身をすべて貼り付けて保存
 *   3. 「デプロイ」→「新しいデプロイ」→ 種類「ウェブアプリ」
 *        次のユーザーとして実行: 自分
 *        アクセスできるユーザー : 全員
 *      →「デプロイ」。表示された URL(…/exec)をコピー
 *   4. vote/config.js の VOTE_API_URL にその URL を貼る
 *
 * 投票はスプレッドシートの「votes」シートに「日時 / 投票者 / 投票先」で記録されます。
 * 同じ名前の人がもう一度投票すると、その人の行が新しい投票先に置きかわります(1人1票)。
 * 投票をやり直したいときは、votes シートの2行目以降を消してください。
 */

var SHEET_NAME = 'votes';
var CANDIDATES = ['野口', '八幡', '武藤', '小川', 'ゲスト']; // config.js と同じにする

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['日時', '投票者', '投票先']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function cleanName_(v) {
  // 先頭の ' は数式よけに付けたものなので外して比べる
  return String(v == null ? '' : v).replace(/^'/, '').trim();
}

function list_() {
  var values = sheet_().getDataRange().getValues();
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var name = cleanName_(values[i][1]);
    if (!name) continue;
    var t = values[i][0];
    out.push({
      time: t instanceof Date ? t.toISOString() : String(t),
      name: name,
      candidate: String(values[i][2])
    });
  }
  return out;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ ok: true, votes: list_() });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_request' });
  }
  var name = String(body.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  var candidate = String(body.candidate || '');
  if (!name) return json_({ ok: false, error: 'name_required' });
  if (CANDIDATES.indexOf(candidate) < 0) return json_({ ok: false, error: 'bad_candidate' });

  // = + - @ で始まる名前が数式として扱われないようにする
  var safeName = /^[=+\-@]/.test(name) ? "'" + name : name;

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet_();
    var values = sh.getDataRange().getValues();
    var row = -1;
    for (var i = 1; i < values.length; i++) {
      if (cleanName_(values[i][1]) === name) { row = i + 1; break; }
    }
    var updated = row > 0;
    if (updated) {
      sh.getRange(row, 1, 1, 3).setValues([[new Date(), safeName, candidate]]);
    } else {
      sh.appendRow([new Date(), safeName, candidate]);
    }
    return json_({ ok: true, updated: updated, votes: list_() });
  } finally {
    lock.releaseLock();
  }
}
