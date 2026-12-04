"use strict";

// ===== 効果音の設定 =====
// mp3ファイルは HTML と同じ階層の「sound」フォルダに入れてください
// 音を入れ替えたいときは、ここのファイル名を変えるだけでOK！
const SOUND_FILES = {
  click: "sound/u_2fbuaev0zn-select-sound-121244.mp3", // 何かをクリックしたとき（全部共通）
  success: "sound/universfield-success-notification-132473.mp3", // 成功・正しいとき
  error: "sound/soundshelfstudio-ui-error-pop-515668.mp3", // エラーのとき
};

// 先に読み込んでおく（押した瞬間に鳴るように）
const sounds = {};
Object.keys(SOUND_FILES).forEach(function (name) {
  const a = new Audio(SOUND_FILES[name]);
  a.preload = "auto";
  a.volume = 0.6;
  sounds[name] = a;
});

// 連打しても鳴るように、コピーを作って再生する（delay: ミリ秒）
function playFile(name, delay) {
  const base = sounds[name];
  if (!base) return;
  setTimeout(function () {
    const a = base.cloneNode();
    a.volume = base.volume;
    a.play().catch(function () {});
  }, delay || 0);
}

// ボタンとゴミ箱アイコンをクリックしたときだけ「クリック音」を鳴らす
// （SweetAlertのダイアログ内のボタンは除外）
document.addEventListener("click", function (e) {
  const btn = e.target.closest(
    "button, input[type='button'], input[type='submit'], .trash"
  );
  if (btn && !btn.closest(".swal2-container, .swal-overlay")) {
    playFile("click");
  }
});

// SweetAlertのダイアログが開くとき、種類に合わせて音を鳴らす
//   success → 成功の音 ／ error → エラーの音
// クリック音と重ならないよう、少し(0.2秒)遅らせる
function setupSwalSound() {
  if (typeof Swal === "undefined") return;
  const originalFire = Swal.fire;
  Swal.fire = function (opts) {
    const kind = opts && (opts.type || opts.icon);
    if (kind === "success") {
      playFile("success", 200);
    } else if (kind === "error") {
      playFile("error", 200);
    }
    return originalFire.apply(Swal, arguments);
  };
}

window.addEventListener(
  "DOMContentLoaded",
  function () {
    if (typeof localStorage === "undefined") {
      window.alert("このブラウザはLocal Storage機能が実装されていません。");
      return;
    } else {
      setupSwalSound();
      viewStorage();
      saveLocalStorage();
      delLocalStorage();
      allClearLocalStorage();
      selectTable();
    }
  },
  false
);

// 2.localStorageへの保存（ほぞん）
function saveLocalStorage() {
  const save = document.getElementById("save");
  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;

      // 値の入力チェック
      if (key == "" || value == "") {
        Swal.fire({
          title: "Memo app", //タイトルをここに設定
          html: "Key、Memoはいずれも必須です。", //メッセージ内容をここに設定
          type: "error", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
          allowOutsideClick: false, //枠外クリックは許可しない
        });
        return;
      } else {
        let w_msg =
          "LocalStorageに\n「" +
          key +
          " " +
          value +
          "」\nを保存（save）しますか？";
        Swal.fire({
          title: "Memo app", //タイトルをここに設定
          html: w_msg, //メッセージ内容をここに設定
          type: "question", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
          showCancelButton: true, // キャンセルボタンの表示
        }).then(function (result) {
          //確認（かくにん）ダイアログで「OK」を押されたとき、保存（ほぞん）する
          if (result.value === true) {
            localStorage.setItem(key, value);
            viewStorage(); //localStorageからのデータの取得（しゅとく）とテーブルへ表示（ひょうじ）
            let w_msg =
              "LocalStorageに" +
              key +
              " " +
              value +
              "を保存（ほぞん）しました。";
            Swal.fire({
              title: "Memo app", //タイトルをここに設定
              html: w_msg, //メッセージ内容をここに設定
              type: "success", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
              allowOutsideClick: false, //枠外クリックは許可しない
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );
}

function selectTable() {
  const select = document.getElementById("select");
  select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      selectCheckBox("select"); //テーブルからデータ選択（せんたく）
    },
    false
  );
}

// 3.localStorageから選択されている行を削除（さくじょ）
function delLocalStorage() {
  const del = document.getElementById("del");
  del.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const chkbox1 = document.getElementsByName("chkbox1");
      const table1 = document.getElementById("table1");
      let w_cnt = 0; //選択（せんたく）されているチェックボックスの数が返却（へんきゃく）される
      w_cnt = selectCheckBox("del"); // テーブルからデータ選択（せんたく）

      if (w_cnt >= 1) {
        let w_msg =
          "LocalStorageから選択されている" +
          w_cnt +
          "件を削除（delete）しますか？";
        Swal.fire({
          title: "Memo app", //タイトルをここに設定
          html: w_msg, //メッセージ内容をここに設定
          type: "question", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
          showCancelButton: true, // キャンセルボタンの表示
        }).then(function (result) {
          //確認（かくにん）ダイアログで「OK」を押されたとき、削除（さくじょ）する
          if (result.value) {
            for (let i = 0; i < chkbox1.length; i++) {
              if (chkbox1[i].checked) {
                localStorage.removeItem(
                  table1.rows[i + 1].cells[1].firstChild.data
                );
              }
            }
            viewStorage(); //localStorageからのデータの取得（しゅとく）とテーブルへ表示（ひょうじ）
            let w_msg =
              "LocalStorageから" + w_cnt + "件を削除（delete）しました。";
            Swal.fire({
              title: "Memo app", //タイトルをここに設定
              html: w_msg, //メッセージ内容をここに設定
              type: "success", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
              allowOutsideClick: false, //枠外クリックは許可しない
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );

  // version-up5 add-str
  // D: table1(親要素)にリスナーを登録し、子要素(ごみ箱アイコン)のクリックをキャッチする
  const table1 = document.getElementById("table1");
  table1.addEventListener("click", (e) => {
    if (e.target.classList.contains("trash") === true) {
      const tr = e.target.parentNode.parentNode; // img → td → tr
      const w_key = tr.cells[1].textContent; // 該当行のkey
      const w_value = tr.cells[2].textContent;
      const w_msg =
        "LocalStorageから「" + w_key + " " + w_value + "」を削除しますか？";
      Swal.fire({
        title: "Memo app",
        html: w_msg,
        type: "question",
        showCancelButton: true,
      }).then(function (result) {
        if (result.value) {
          localStorage.removeItem(w_key);
          viewStorage(); // 一覧を再表示
          Swal.fire({
            title: "Memo app",
            html:
              "LocalStorageから" +
              w_key +
              " " +
              w_value +
              "を削除(delete)しました！",
            type: "success",
            allowOutsideClick: false,
          });
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    }
  });
  // version-up5 add-end
}

// 4.localStorageからすべて削除（さくじょ）
function allClearLocalStorage() {
  const allClear = document.getElementById("allClear");
  allClear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      let w_msg =
        "LocalStorageのデータをすべて削除（all clear）します。\nよろしいですか？";
      Swal.fire({
        title: "Memo app", //タイトルをここに設定
        html: w_msg, //メッセージ内容をここに設定
        type: "question", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
        showCancelButton: true, // キャンセルボタンの表示
      }).then(function (result) {
        if (result.value) {
          localStorage.clear();
          viewStorage(); //localStorageからのデータの取得（しゅとく）とテーブルへ表示（ひょうじ）
          let w_msg = "LocalStorageのデータをすべて削除（all clear）しました。";
          // window.alert(w_msg);
          Swal.fire({
            title: "Memo app", //タイトルをここに設定
            html: w_msg, //メッセージ内容をここに設定
            type: "success", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
            allowOutsideClick: false, //枠外クリックは許可しない
          });
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    },
    false
  );
}

// テーブルからデータ選択（せんたく）
function selectCheckBox(mode) {
  let w_cnt = 0; //選択されているチェックボックスの数
  const chkbox1 = document.getElementsByName("chkbox1");
  const table1 = document.getElementById("table1");
  let w_textKey = ""; // work
  let w_textMemo = ""; // work

  for (let i = 0; i < chkbox1.length; i++) {
    if (chkbox1[i].checked) {
      if (w_cnt === 0) {
        //最初にチェックされている行をワークに退避
        w_textKey = table1.rows[i + 1].cells[1].firstChild.data;
        w_textMemo = table1.rows[i + 1].cells[2].firstChild.data;
      }
      w_cnt++; //選択されているチェックボックスの数をカウント
    }
  }

  document.getElementById("textKey").value = w_textKey;
  document.getElementById("textMemo").value = w_textMemo;

  if (mode === "select") {
    if (w_cnt === 1) {
      return w_cnt;
    } else {
      Swal.fire({
        title: "Memo app", //タイトルをここに設定
        html: "１つ選択（select）してください。", //メッセージ内容をここに設定
        type: "error", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
        allowOutsideClick: false, //枠外クリックは許可しない
      });
    }
  }

  if (mode === "del") {
    if (w_cnt >= 1) {
      return w_cnt;
    } else {
      Swal.fire({
        title: "Memo app", //タイトルをここに設定
        html: "１つ以上選択（select）してください。", //メッセージ内容をここに設定
        type: "error", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
        allowOutsideClick: false, //枠外クリックは許可しない
      });
    }
  }
}

// localStorageからのデータの取得(しゅとく)とテーブルへ表示(ひょうじ)
function viewStorage() {
  const list = document.getElementById("list");
  // htmlのテーブル初期化(しょきか)
  while (list.rows[0]) list.deleteRow(0);

  // localStorageすべての情報(じょうほう)の取得(しゅとく)
  for (let i = 0; i < localStorage.length; i++) {
    let w_key = localStorage.key(i);

    // localStorageのキーと値(あたい)を表示(ひょうじ)
    let tr = document.createElement("tr");
    let td1 = document.createElement("td");
    let td2 = document.createElement("td");
    let td3 = document.createElement("td");
    let td4 = document.createElement("td"); // A: ごみ箱アイコン用のtd

    list.appendChild(tr);
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4); // B: 作ったtdをtrに追加

    td1.innerHTML = "<input name='chkbox1' type='checkbox'>";
    td2.innerHTML = w_key;
    td3.innerHTML = localStorage.getItem(w_key);
    // C: ごみ箱アイコン（class="trash" をクリック判定に使う）
    td4.innerHTML = "<img src='img/no-trash.png' class='trash' alt='削除'>";
  }

  // jQueryのplugin tablesorterを使ってテーブルのソート
  // sortList: 引数1...最初からソートしておく列を指定、引数2...0…昇順,1…降順
  $("#table1").tablesorter({
    //tablesort add
    sortList: [[1, 0]], //tablesort add
    headers: { 0: { sorter: false }, 3: { sorter: false } }, // 選択列・削除列はソートしない
  }); //tablesort add

  $("#table1").trigger("update"); //tablesort add
}
