---
status: accepted
date: 2026-12-08
scope: client
decision-makers: zui
consulted: Claude
informed:
---

# 部品の名前は shadcn を手本にする

## 背景と課題 (Context and Problem Statement)

`components/ui/` の部品は、それぞれ作るときに名前を決めてきた。PromptInput は AI Elements に合わせ、ChatMessage は契約で発言の型を作ったときにぶつからないよう頭に Chat を付けた、というように、付け方がそろっていない。これから発言の一覧・会話の一覧・ファイルを付ける部品・モデルを選ぶ部品と、AI チャットの部品を多く作るので、先に名前の付け方を決める。

2026-12 の時点で、AI チャット向けの部品集の名前は次のとおり分かれている。

| 役目             | shadcn/ui の本体 | AI Elements（shadcn 版・Vercel 版） | assistant-ui  | prompt-kit    | CopilotKit           |
| ---------------- | ---------------- | ----------------------------------- | ------------- | ------------- | -------------------- |
| 発言             | Message・Bubble  | Message                             | Message       | Message       | CopilotChat の接頭辞 |
| 入力欄           | なし             | PromptInput                         | Composer      | PromptInput   | CopilotChat の接頭辞 |
| 発言の一覧       | MessageScroller  | Conversation（Vercel 版）           | Thread        | ChatContainer | CopilotChat の接頭辞 |
| 会話の一覧       | なし             | なし                                | ThreadList    | なし          | なし                 |
| 返答の Markdown  | なし             | MessageResponse                     | MarkdownText  | Markdown      | なし                 |
| コード           | CodeBlock        | CodeBlock                           | なし          | CodeBlock     | なし                 |
| ファイルを付ける | Attachment       | Attachments（Vercel 版）            | Attachment    | FileUpload    | なし                 |
| モデルを選ぶ     | なし             | ModelSelector                       | ModelSelector | なし          | なし                 |

shadcn/ui の本体には、2026-06 に Message・Bubble・MessageScroller・Attachment・Marker が、2026-10 に CodeBlock・Trace が入った。どれも AI 向けの接頭辞が無く、ほかの部品と同じ場所に並ぶ。AI Elements は、2026-10 に Vercel から shadcn/ui に移り、部品ではなく組み合わせ方の見本として置かれている。Vercel 版は 2026-11 末で非推奨になった。

## 決定要因 (Decision Drivers)

- 名前を探す先が決まっていて、作る人によって付け方がぶれないこと
- 部品の Base UI を包む作りと、shadcn/ui の作りが近く、ドキュメントを手本として読めること
- 契約と画面の言葉（chat は 1 つの会話）と食い違わないこと
- 部品の名前と、契約の型の名前が、同じファイルの中でぶつからないこと

## 検討した選択肢 (Considered Options)

- shadcn/ui を手本にし、契約の型とぶつかるときだけ Chat を付ける
- assistant-ui の言葉にそろえる
- AI に向けた部品に接頭辞を付ける
- shadcn/ui の名前どおりにし、ぶつかったら import で別名を付ける

## 決定 (Decision Outcome)

**選択: shadcn/ui を手本にし、契約の型とぶつかるときだけ Chat を付ける**

決め手は、**名前を探す先が 1 つに決まり、AI に向けた部品も汎用の部品と同じ付け方で済む**こと。

包む Base UI の部品が 1 つに決まる部品（Menu・Toast・AlertDialog など）は、Base UI の部品名にする。パーツ名と同じく、Base UI の文書と見比べられるため。そのほかの部品は、次の順に当てて、最初に当たったもので決める。

1. shadcn/ui の本体に同じ役目の部品があれば、その名前にする
2. 無ければ、AI Elements の名前にする。shadcn 版を先に見て、無い名前だけ Vercel 版を見る。2 つがぶつかったら shadcn 版を取る（Vercel 版は非推奨のため）
3. それも無ければ、このリポジトリの言葉（契約・画面の文字）で付ける

付け方には、次も当てる。

- AI に向けた部品かどうかで、接頭辞もフォルダも分けない（ADR-10 と同じく、`components/ui/` に平らに並べる）
- 契約の型とぶつかる名前（Message・Attachment など）のときだけ、頭に Chat を付けて「会話の〜」の名前にする（ChatMessage は会話の発言）。Chat は、ほかの名前と同じく 1 つの会話の意味で使う。`ui/` の部品は契約を読まないが（ADR-08）、組み立てる `features/` では、部品と契約の型を同じファイルで読むため
- パーツが複数ある部品のパーツ名は、包む Base UI のパーツ名に合わせる。Base UI に無ければ、部品名を当てた部品集（shadcn/ui の本体か AI Elements）のサブパーツ名から部品名を外したもの（AI Elements の PromptInputTextarea なら `PromptInput.Textarea`）にする

この決め方は、これから名前を付ける部品とパーツに当てる。今の部品とパーツは、汎用の部品も含めて名前を変えない。IconButton（shadcn/ui では Button の大きさの 1 つ）や AlertDialog の Actions のパーツ（shadcn/ui では Footer）のように、この決め方より前に付けて合わない名前も、当て直さない（名前を変えると、使う側とストーリー・Guide を直すことになり、得るものが付け方の見た目のそろいだけのため）。

AI チャットの部品には、次のとおり当てる。

| 部品                      | 名前             | 当てたもの                                                                                                                                                   |
| ------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 発言                      | ChatMessage      | 1 で Message になるが、契約は発言を Message の言葉で扱い（MessageId・MessageText など）、発言の型を作れば Message になるので、会話の発言として Chat を付ける |
| 入力欄                    | PromptInput      | 2                                                                                                                                                            |
| 返答の Markdown           | Markdown         | 3（AI Elements の MessageResponse は Message のパーツで、1 つの部品としての名前ではない）                                                                    |
| コード                    | CodeBlock        | 1                                                                                                                                                            |
| 発言の一覧                | MessageScroller  | 1                                                                                                                                                            |
| 会話の一覧                | ChatList         | 3                                                                                                                                                            |
| ファイルを付ける          | Attachment       | 1。契約にファイルの型（Attachment）を作るなら、会話のファイルとして ChatAttachment                                                                           |
| モデルを選ぶ              | ModelSelector    | 2                                                                                                                                                            |
| 選択肢（Generative UI）   | 作るときに決める | 2 では Vercel 版の AI Elements の Question（問いと選択肢を並べる）が当たる                                                                                   |
| 棒グラフ（Generative UI） | 作るときに決める | 1 では shadcn/ui の本体の Chart が当たる。グラフのライブラリの部品名（BarChart など）とぶつけない                                                            |

Vercel 版の AI Elements は、発言の一覧を Conversation と呼ぶ。このリポジトリでは会話は chat なので、Conversation にすると会話そのものと同じ意味の名前になる。1 で shadcn/ui の本体の MessageScroller が先に当たるので、Conversation は使わない。

### 結果 (Consequences)

- Good, because 名前を探す先が決まり、作るたびに部品集を比べ直さずに済む
- Good, because shadcn/ui のドキュメントとソースを、パーツの分け方まで手本として読める
- Good, because AI に向けた部品かどうかの境目を決めずに済む
- Bad, because shadcn/ui が名前を変えたり部品を足したりしたら、追いかけるかを決めることになる
- Bad, because Chat の付く部品（ChatMessage）と付かない部品（MessageScroller）が並び、Chat の有無から役目は読めない

### 確認方法 (Confirmation)

検査では止められない。部品を作るときと、PR のレビューで確かめる。

## 各選択肢の評価 (Pros and Cons of the Options)

### shadcn/ui を手本にし、契約の型とぶつかるときだけ Chat を付ける — 採用

- Good, because Base UI を包む作りが shadcn/ui と近く、名前もパーツの分け方も、そのまま手本にできる
- Good, because ぶつかる名前だけを直すので、ほかの部品は手本と同じ名前のまま
- Bad, because ぶつかるかどうかは、契約の型が先にできるかで変わる。部品を先に作ると、あとから名前を変えることがある

### assistant-ui の言葉にそろえる

発言の一覧を Thread、入力欄を Composer、会話の一覧を ThreadList と呼ぶ。primitive と部品の名前が 1 つの言葉でそろっている。

- Good, because 1 つの部品集の中で、言葉がそろっている
- Bad, because 契約と画面は、会話を chat と呼んでいる。Thread を持ち込むと、同じものに 2 つの名前ができる
- Bad, because データの型も ThreadMessage のように Thread の言葉で付けていて、契約の型の名前と合わない

### AI に向けた部品に接頭辞を付ける

CopilotKit のように、AI チャットの部品だけに接頭辞（`Chat`・`Ai` など）を付けて、汎用の部品と分ける。

- Good, because 名前を見るだけで、AI チャットの部品だと分かる
- Bad, because shadcn/ui の本体は、Message や MessageScroller に接頭辞を付けていない
- Bad, because CodeBlock や Markdown のように、AI に向けた部品か汎用の部品かの境目があいまいなものが多い（ADR-10 で、チャット向けの部品かでフォルダを分けなかったのと同じ理由）

### shadcn/ui の名前どおりにし、ぶつかったら import で別名を付ける

発言の部品も Message と呼び、契約の Message 型と同じファイルで読むときは、`import { Message as MessageRoot }` のように別名を付けて避ける。shadcn/ui の AI Elements の移行の手順が、このやり方を案内している。

- Good, because 部品の名前が、手本と全く同じになる
- Bad, because 別名が、使う側のファイルごとにばらつく
- Bad, because 同じ部品を、ファイルによって Message とも MessageRoot とも呼ぶことになり、名前で探しにくい

## 補足情報 (More Information)

- [shadcn/ui の部品の一覧](https://ui.shadcn.com/docs/components)
- [shadcn/ui の AI Elements](https://ui.shadcn.com/docs/ai-elements)（Vercel 版からの移行の手順も、このページにある）
- shadcn/ui の変更履歴: [2026-06 のチャットの部品](https://ui.shadcn.com/docs/changelog/2026-06-chat-components)・[2026-10 の Trace・Code Block・AI Elements](https://ui.shadcn.com/docs/changelog/2026-10-ai-elements)
- [Vercel 版の AI Elements](https://github.com/vercel/ai-elements)（README に非推奨にする時期がある）
- [assistant-ui](https://github.com/assistant-ui/assistant-ui)・[prompt-kit](https://github.com/ibelick/prompt-kit)・[CopilotKit](https://github.com/CopilotKit/CopilotKit)
- 関係する ADR: ADR-08（見た目の部品は機能を知らなければ ui に置く）、ADR-10（ui の部品はほかの部品を読むかで分けない）、ライブラリ関連/ADR-03（部品に Base UI と CSS Modules を採用）
