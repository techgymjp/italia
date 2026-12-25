# Pizzaiolo 🍕

奥の薪窯から職人さんがどんどん投げてくる焼きたてピッツァを、手前からお皿を投げて受け止める 3D ゲーム。

## 遊び方
- 職人さんがピッツァを、いずれかのテーブルに向けて投げてきます
- テーブルに出る着地マークと、ピッツァの影で落ちる場所を読みます
- 画面を上へ**フリック**してお皿を投げます。指を動かした長さが距離（速さは±1割ほどの補助）、向きが方向。動かしている間は止まる位置に青い印が出ます
- お皿はテーブルに着地したあと少し滑って止まります。着地点にお皿があればキャッチ
- 1枚でも落としたらゲームオーバー（Android アプリでは、広告を見ると落としたピッツァをもう一度投げてもらえる。1 ゲーム 3 回まで）
- 音（BGM・効果音）はゲーム開始前に書き出しておき、プレイ中は再生するだけなので途切れません
- 6枚キャッチごとにレベルアップ（速くなる・カーブする・2枚同時・着地マークが遅れて出る）
- ど真ん中キャッチ（PERFETTO）とコンボでボーナス
- 結果画面からスコアをシェア（端末の共有シート、X、LINE、コピー）。シェアされるURLは Web 版 https://techgymjp.github.io/italia/ 、共有文には #Pizzaiolo #techgym が付く

言語：日本語 / English / Español / Português (Brasil) / Deutsch / Français / Italiano / 한국어 / 繁體中文 / Bahasa Indonesia / Русский / Tiếng Việt / Türkçe / ไทย / العربية の 15 言語（端末の言語で自動選択。タイトル画面のプルダウンで切り替え可。URL に `?lang=ko` のように付けても指定できる。アラビア語は右から左に表示）。文言は `lang/<言語>.js`（キーは `lang/en.js` と同じ）

キーボード：←→ で狙い、スペース長押しで力をためて離すと投げる。P で一時停止。

## 公開URL
https://techgymjp.github.io/italia/ （GitHub Pages）

## Android アプリ

- 動作確認用 APK（テスト広告）：リリース画面 https://github.com/techgymjp/italia/releases/tag/android-latest
- APK の直接ダウンロード：https://github.com/techgymjp/italia/releases/latest/download/pizzaiolo.apk
- スマホのカメラで読み取ると、リリース画面が開きます

  ![APK のリリース画面の QR コード](docs/apk-qr.png)

パッケージ名は `jp.techgym.italia`。Capacitor 8 で、ゲームのファイルをアプリに同梱しています（オフラインで遊べる）。
`main` ブランチへの push のたびに GitHub Actions（`.github/workflows/android.yml`）が APK を作り、上のリリースに載せます。
GitHub Secrets（`ANDROID_KEYSTORE_BASE64` など 4 つ）を登録すると、Google Play 用の署名付き AAB も作り、実行結果の Artifacts（`pizzaiolo-release-aab`）に置きます。

| 広告 | 出す場面 |
| --- | --- |
| バナー | タイトル・あそびかた・ポーズ・結果画面だけ（プレイ中は出さない） |
| 全画面広告 | プレイ開始、タイトルに戻る、ポーズからの再開、結果画面からもう一度 のたびに毎回 |
| リワード広告 | ピッツァを落としたときの「広告を見て続ける」（同じピッツァを同じ軌道で投げ直す。1 ゲーム 3 回まで。結果画面とシェア文に「やり直し N 回」） |

- AdMob のアプリ ID は `android/app/src/main/res/values/strings.xml`、広告ユニット ID は `ads.js` にある。動作確認用 APK は Google 公式のテスト広告、Google Play 用の AAB（`ADMOB_MODE=production`）だけが本番の広告を使う
- 手元でアプリ用ファイルを作る：`npm ci` → `npm run android:sync`（テスト広告）。Android Studio で開くなら `npm run android:open`
- Google Play の掲載文（日英、ASO のメモ付き）とストア用の画像は `docs/store/`（`listing.md`）
- アプリ用のビルド（`npm run build:app`）では、Web 版だけのテスト用コード（`// @web-only-start` 〜 `// @web-only-end`）を取り除きます

## 構成
- `index.html` / `style.css` / `game.js` — ビルド不要の静的ファイル（Web 版はこのまま配信）
- `lang/*.js` — 画面の文言（15 言語）。Android のホーム画面のアプリ名は `android/app/src/main/res/values-<言語>/strings.xml`
- `ads.js` / `ads-config.js` / `build-info.js` — 広告（アプリのみ動く）、広告モード、ビルド番号。アプリ用は `scripts/build-web.js` が `www/` に作り直す
- `android/` / `capacitor.config.json` / `assets/` — Android アプリ（`assets/` はアイコンと起動画面の元画像）
- `favicon.svg` / `favicon-32.png` / `apple-touch-icon.png` — アイコン
- `vendor/three.min.js` — 3D 描画ライブラリ [three.js](https://threejs.org/) r149（MIT、`vendor/three.LICENSE`）
- 部屋・窯・職人さん・テーブル・ピッツァはすべてコードで生成（画像ファイルなし）。ピッツァの表面（ソース、モッツァレラ、バジル、焦げ目など）は起動時に Canvas で描いています

## 起動
```bash
python3 -m http.server 8000
```

## ライセンス

著作権はテックジム株式会社に帰属します（All rights reserved）。許可なく複製・改変・再配布すること、Web サイトやアプリ（Google Play、App Store など）として公開・販売すること、名前・ロゴ・アイコン・画像を使うことを禁止します。
テックジムの受講生が学習目的で複製・改変することは許可しますが、アプリストアでの公開、広告の掲載、販売などの商用利用は禁止し、著作権表示を残してください。
同梱している three.js は MIT License です。詳しくは `LICENSE` を見てください。
