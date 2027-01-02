---
status: accepted
date: 2026-12-10
scope: web
decision-makers: zui
consulted: Claude
informed:
---

# 一覧の部品は入れ物と行をパーツに分け並べるのは使う側にする

## 背景と課題 (Context and Problem Statement)

左の帯に出す会話の一覧（ChatList）を `ui/` に作るときに、部品の形を決める。同じ行が並ぶ部品は、これからも増える（対応済みの会話の一覧、メニュー、設定の項目など）。

形の候補は 3 つある。`ui/` に置くのを 1 行だけ（ChatItem）にして、並べる入れ物は使う側に任せるか。会話の配列を受け取って、中で行を並べるか。入れ物と行の両方をパーツにして、使う側に組み立てさせるか。

入れ物には、会話のデータと関係の無い見た目の仕事がある。ナビゲーションの役割と名前（`nav` と `aria-label`）、スクロール領域とスクロールバー、`ul` で並べること、ツールチップの出る間合いをそろえることだ。さらに、行と入れ物の CSS がかみ合っている。スクロールバーが出たときだけ、一覧の右に余白を足して、行に重ねて出す操作のボタンにかぶらないようにしている。開いている行を囲む線も、一覧の上下の余白で切れないように合わせている（注: 2027-01-02 に、開いている行を囲む線はやめた。一覧の上下の余白は、フォーカスの輪が切れないように残している）。

## 決定要因 (Decision Drivers)

- 見た目は `ui/` の 1 か所に置き、`features/` は組み立てだけにすること（ADR-08）
- `ui/` の部品が、会話などの特定のデータの形を知らないこと
- 同じ部品を、中身や操作を替えて使い回せること
- 行と入れ物のかみ合う CSS が、部品をまたいで分かれないこと

## 検討した選択肢 (Considered Options)

- 入れ物も行もパーツにし、並べるのは使う側にする
- データの配列を受け取り、部品の中で行を並べる
- 行だけを `ui/` に置き、入れ物は `features/` で作る

## 決定 (Decision Outcome)

**選択: 入れ物も行もパーツにし、並べるのは使う側にする**

決め手は、**入れ物の見た目を `ui/` に置いたまま、`ui/` がデータの形を知らずに済む**こと。

- 同じ行が並ぶ `ui/` の部品は、入れ物（`Root`）と行（`Item`）と、行の中身（`Link`・`Action` など）をパーツにする。パーツの名前は ADR-11 に従う
- データを回して行を並べるのは、使う側（`features/`）にする。`ui/` の部品は、データの配列を props で受け取らない
- 入れ物が持つ見た目（スクロール・余白・並べるための要素・役割）は、行の見た目と同じ部品の CSS に書く

```tsx
// features/ の部品で並べる
<ChatList.Root aria-label="会話">
  {chats.map((chat) => (
    <ChatList.Item key={chat.id}>
      <ChatList.Link render={<Link to="/chats/$chatId" params={{ chatId: chat.id }} />}>
        {chat.name}
      </ChatList.Link>
      <ChatList.Action>{/* 行の操作の Menu */}</ChatList.Action>
    </ChatList.Item>
  ))}
</ChatList.Root>
```

### 結果 (Consequences)

- Good, because 入れ物と行のかみ合う CSS が、1 つの部品の中にまとまる
- Good, because `ui/` の部品がデータの形を知らないので、契約の形が変わっても `ui/` を直さずに済む
- Good, because 行の中身（操作のメニューなど）を替えて、同じ部品をほかの一覧にも使える
- Bad, because 使う側が、パーツを正しい入れ子で並べる必要がある。並べ方は Guide とストーリーで見せる
- Bad, because 1 つの一覧を出すだけでも、使う側に `map` を書くことになる

### 確認方法 (Confirmation)

`apps/web/src/components/ui/ChatList/` の `index.tsx`（パーツ）と `index.guide.mdx`（組み立て方）。レビューで、`ui/` の部品がデータの配列を props で受け取っていないかを見る。

## 各選択肢の評価 (Pros and Cons of the Options)

### 入れ物も行もパーツにし、並べるのは使う側にする — 採用

- Good, because 見た目は `ui/` に、組み立ては `features/` に分かれる（ADR-08 と同じ分け方）
- Good, because shadcn/ui の Sidebar（SidebarMenu・SidebarMenuItem・SidebarMenuButton・SidebarMenuAction）と同じ分け方で、手本と見比べられる
- Bad, because パーツが多く、初めて使う人は組み立て方を Guide で読むことになる

### データの配列を受け取り、部品の中で行を並べる

`chats` のような配列と、行ごとのリンクや操作を作る関数を props で受け取り、部品の中で行を並べる。

- Good, because 使う側は配列を渡すだけで済む
- Bad, because `ui/` の部品が、会話の形（名前・時刻・件数・返答中か）を知ることになる
- Bad, because 行ごとのリンク・補足・操作を渡すために、props や関数の props が増え続ける
- Bad, because 対応済みの一覧のように、行の操作だけを替えたいときにも、props を足すことになる

### 行だけを `ui/` に置き、入れ物は `features/` で作る

`ui/` には 1 行の部品（ChatItem）だけを置き、スクロール領域や `ul` は `features/` の部品で作る。

- Good, because `ui/` の部品が小さくなる
- Bad, because 入れ物の見た目（スクロールバー・余白・役割）が `features/` に入り、ADR-08 の分け方から外れる
- Bad, because スクロールバーと操作のボタン、開いている行の線と一覧の余白のかみ合いが、2 つの部品の CSS に分かれ、片方だけ直してずれていく（注: 開いている行の線は 2027-01-02 にやめた。今かみ合うのは、行のフォーカスの輪と一覧の余白）

## 補足情報 (More Information)

- 関係する ADR: ADR-08（見た目の部品は機能を知らなければ ui に置く）、ADR-11（部品の名前は shadcn を手本にする）
- 今ある部品でも、Menu・AlertDialog はパーツで組み立てさせ、MessageScroller は並べる発言を使う側から `children` で受けている
