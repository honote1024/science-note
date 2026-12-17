# りかノート｜小テスト

https://honote1024.github.io/science-note/

小学6年生向けの中学受験理科・基礎反復プリントジェネレータです。既存の「計算ノート」の左側操作パネル、単元切り替え、解答表示、リセット、A4印刷に合わせています。

## 使い方

1. `index.html` をブラウザで開く（ダブルクリックで可）。
2. 左の分野ボタンと単元、出題形式（ミックス・知識・計算）、問題数（5・10・15・20問）を選ぶ。変更と同時に新しいセットを生成します。
3. 「解答を表示」で同じ問題の解答を確認。「問題を表示」で戻ります。
4. 印刷内容を選択して「印刷」。A4縦、倍率100%、ブラウザのヘッダー・フッターなしを推奨します。10問につき1ページ（5問のページは広い欄）。問題と解答は別ページです。
5. 「問題のリセット」で同一条件の新しいセットを生成します。単元内の知識問題は同じセットで重複しません。リセット時も可能な限り直前の問題を避けます。

単元別の知識問題は16問ずつなので、「知識」かつ単一単元では20問は選択できません。ミックスは知識と計算をほぼ半数ずつ選びます。総合・分野別では単元の偏りを抑えて出題します。生物の計算は観察データ・倍率・発芽率等の数量処理が中心です。

## GitHub Pagesで公開

### GitHubで新規リポジトリを作る場合

1. ZIPを解凍し、`science-note` フォルダをVSCodeで開きます。
2. GitHubで空のリポジトリ `science-note` を作成します（READMEなどは追加せず空で作成）。
3. VSCodeのターミナルで以下を実行します。`YOUR_NAME` は自分のGitHubユーザー名に置換してください。

```bash
git init
git add .
git commit -m "Add science worksheet generator"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/science-note.git
git push -u origin main
```

4. GitHubのリポジトリで **Settings → Pages → Build and deployment** の Source を **Deploy from a branch** にし、Branch を **main / (root)** にして Save。
5. 公開先は通常 `https://YOUR_NAME.github.io/science-note/` です。公開設定を確認してください。

既存の教材リポジトリに入れる場合は、`science-note/` フォルダごと公開対象ディレクトリへ追加し、既存サイトのトップページから `<a href="./science-note/">りかノート｜小テスト</a>` をリンクしてください。既存リポジトリでは `git init` や remote の再設定は不要です。

## 構成

```text
science-note/
├── index.html       # 操作パネルと画面構造
├── style.css        # 画面・A4印刷レイアウト
├── knowledge.js     # 知識問題 192問（12単元×16問）
├── calculations.js  # 数値を変える計算問題テンプレート 54種
├── app.js           # 抽選・画面・解答・印刷の処理
├── .nojekyll        # GitHub Pages用
└── README.md
```

外部ライブラリ、CDN、サーバー、npm、APIキーは不要です。全ファイルを同じフォルダに置いてください。通信不要で動作します。問題はページを開くたびに抽選されるため、同一問題を保存したい場合は印刷ダイアログからPDFとして保存してください。

## 問題の追加

`knowledge.js` の単元ごとの文字列に `問題|解答|補足（省略可）` の形式で1行追加してください。`calculations.js` は単元ごとに乱数関数 `r(最小, 最大)` を受け取り、`[問題文, 解答, 解説]` を返す関数を登録します。新しい単元を追加するには `app.js` の `UNITS` と両方の問題ファイルを更新します。長い問題はA4の枠内に収まるか確認してください。
