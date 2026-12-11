# ローカル Mock Server

## 開発サーバー

`vp run dev` で FE と BE が立ち上がる。開くのは <http://localhost:5173/> だけでよい。

- 画面は、いつもローカル Mock Server（MSW）と疎通する。本物の BE を確かめるときは、`vp run build` してから `vp run preview` を使う
- 起動時に DB のマイグレーションが流れる。ローカルの D1 は `apps/web/.void/v3/d1/` にあり、消すと空に戻る

## 失敗の画面を見る

URL に `?scenario=<名前>` を付けると、MSW が失敗の応答を返す。コードは書き換えない。外して読み直せば元に戻る。

```text
http://localhost:5173/?scenario=message.create.error
```

名前は `<API>.<状態>`（例: `message.list.many`・`chat.stream.slow`）。各 API のシナリオは、このフォルダの `api/` の下の、API の名前の `.` を `/` にしたフォルダの `scenarios.ts` にある（`message.list` なら `api/message/list/scenarios.ts`）。知らない名前を付けると、正常系で動きつつ、使える名前の一覧をコンソールに出す。
