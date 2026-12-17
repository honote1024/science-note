# りかノート｜小テスト v2
https://honote1024.github.io/science-note/

小学6年生の中学受験理科向け。基礎事項を覚えた後、知識の運用・立式・条件整理を反復するプリントジェネレータです。4分野12単元、知識180問・計算71種類。計算問題は同じ型で数値・図が変化します。入試基礎〜標準を想定しており、長い実験考察・難関校の大問を完全に網羅する教材ではありません。生物などの数量問題には実験条件を明記したモデル計算も含みます。

## 使い方

- `index.html` をブラウザで開く（オフラインでも可）。
- 左の分野→単元→出題形式→問題数の順に設定。変更と同時に問題が生成されます。
- 「解答を表示」で同じ問題の解答・解説を確認。「問題のリセット」で再生成します。
- 「印刷」から問題と解答／問題のみ／解答のみを選択。用紙はA4縦・倍率100%（実寸）、ブラウザのヘッダー・フッターはオフを推奨。図付きまたは計算・ミックスは5問/ページ、図なしの知識のみは最大10問/ページ。解答も問題と同じページ割りです。単一単元の知識のみは15問までです。

## 今回の変更

- 知識問題を全面改訂：現象の説明、対照実験、条件比較、結果からの推論。
- 計算問題を全面改訂：多段階の立式、反応の過不足、溶解度、熱収支、観測値の逆算など。てこ・滑車・ばね・回路・光学などは問題と数値が連動するSVG模式図を表示。表は実測値風のモデルデータです。
- 問題・解答の余白と図の見やすさを確保するためA4の配置を改訂。操作パネルは従来通り。
- 図中の線の長さは原則として模式的。数値の注記を優先してください。

## ファイル構成

| ファイル           | 役割                                   |
| ------------------ | -------------------------------------- |
| `index.html`       | 画面の構造、各スクリプトの読み込み     |
| `style.css`        | 画面・印刷用CSS                        |
| `diagrams.js`      | SVG模式図・表を生成する共通関数        |
| `knowledge.js`     | 知識問題の問題文、正答、解説、必要な図 |
| `calculations.js`  | ランダムな計算問題の生成関数           |
| `app.js`           | 抽選、画面操作、プリント生成           |
| `.prettierrc.json` | HTML整形時の空白ルール                 |
| `.nojekyll`        | GitHub Pages用                         |

### アプリ内部の流れ

`app.js` は、上から次の順に処理を分けています。

1. `GROUPS`・`UNITS`・`MODE_LABELS` で画面に使う設定を定義する。
2. `drawKnowledgeQuestions` と `drawCalculationQuestions` で問題を抽選する。
3. `renderQuestion`・`renderPage`・`renderPages` でプレビュー用HTMLを組み立てる。
4. `renderApplication` で現在の `state` を画面と印刷領域へ反映する。
5. `attachEventListeners` で操作を受け取り、必要な場合だけ再生成する。

画面の選択状態は `state` に集約しています。新しい設定を追加するときは、状態を更新した後に `generateNewSet` または `renderApplication` を呼び出してください。

### 問題を編集する

`knowledge.js` の各単元内は1行1問、`問題文|答え|解説` の順です。解説が不要なら末尾を空欄にできます。単元IDは `app.js` の `UNITS` を参照。図を付ける場合は末尾の `.figure` 設定を参考にしてください。

`calculations.js` の各関数は `r(最小整数,最大整数)` を引数として使い、`[問題文, 正答, 解説, 図または表（省略可）]` を返します。必ず同じ変数から問題・答え・図の数値を生成します。分数や小数の場合は必要な丸め方・単位を問題に明記してください。図は `D.lever`、`D.pulley`、`D.circuit`、`D.table` などの共通関数を利用できます。

### コードを検証・整形する

JavaScriptの構文を確認するには、プロジェクトのフォルダで次を実行します。

```bash
node --check app.js
node --check diagrams.js
node --check knowledge.js
node --check calculations.js
```

全ファイルの書式を揃える場合は、次を実行します。Prettierは一時実行されるため、プロジェクトへのインストールは不要です。

```bash
npx --yes prettier@3.4.2 --write app.js calculations.js knowledge.js diagrams.js index.html style.css README.md .prettierrc.json
```

## 既存の science-note を v2 に更新する（推奨）

1. ZIPを解凍し、中の `science-note` フォルダを開く。
2. その**中身**を、すでにGitHubと接続済みのMac上の `science-note` フォルダへコピーし、同名ファイルを置き換える。新規の `diagrams.js` も必ずコピーする。既存フォルダ自体や隠しフォルダ `.git` は削除しない。
3. VSCodeで既存の `science-note` フォルダを開いてブラウザで `index.html` を確認する。
4. ターミナルで以下を実行する。

```bash
git status
git add .
git commit -m "Revise science questions and add diagrams"
git push
```

公開済みのGitHub Pagesはデプロイ後に同じURLで更新されます。キャッシュで旧版が表示される場合はブラウザを再読み込みしてください。`git init` や `git remote add` をやり直す必要はありません。

## 新規リポジトリの場合

GitHubで空のリポジトリを作成し、ローカルの `science-note` フォルダで `git init`、`git add .`、`git commit -m "Initial commit"`、`git branch -M main` を実行してください。GitHubで表示される自分のリポジトリの正しいHTTPS URLを `git remote add origin` の後ろに指定し、`git push -u origin main` を実行します。`origin` が登録済みなら `git remote set-url origin` を使用します。

GitHub Pagesの利用にはアカウントのプランとリポジトリの公開設定が対応している必要があります。公開可能なら Settings → Pages → Deploy from a branch → main / (root) を選択。Publicにする場合はソースコードとコミット履歴も公開されることに注意してください。

## Ver.2.1 モバイル表示修正

SVGの幅・高さ・縦横比を明示し、小画面では固定の描画領域を確保します。問題文・図・解答欄をCSS Gridで配置し、`display: contents`への依存をなくしました。全教材データはVer.2と同一です。CSS/JSのURLにバージョンを付けて旧版キャッシュとの混在を防ぎます。
