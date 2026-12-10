import { mergeProps } from "@base-ui/react/merge-props";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { useRender } from "@base-ui/react/use-render";
import { useId, useRef, type ReactElement, type ReactNode } from "react";

import * as Tooltip from "#/client/components/ui/Tooltip/index.tsx";

import { isTruncated } from "./utils/isTruncated";

import styles from "./index.module.css";

type RootProps = {
  /** 一覧の名前（「会話」など）。読み上げで、どのナビゲーションかを伝える */
  "aria-label": string;
  /** `ChatList.Group` を、上に出したい順に並べて渡す */
  children: ReactNode;
};

export const Root = (props: RootProps) => (
  <nav className={styles.root} aria-label={props["aria-label"]}>
    <Tooltip.Provider>
      <ScrollArea.Root className={styles.scrollArea}>
        <ScrollArea.Viewport className={styles.viewport}>
          <ScrollArea.Content className={styles.content}>
            <div className={styles.groups}>{props.children}</div>
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar className={styles.scrollbar}>
          <ScrollArea.Thumb className={styles.thumb} />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </Tooltip.Provider>
  </nav>
);

type GroupProps = {
  /** まとまりの見出し（「今日」「昨日」など）。読み上げでも、まとまりの名前になる */
  label: string;
  /** `ChatList.Item` を、上に出したい順に並べて渡す */
  children: ReactNode;
};

export const Group = (props: GroupProps) => {
  const labelId = useId();
  return (
    <div className={styles.group} role="group" aria-labelledby={labelId}>
      <div className={styles.groupLabel} id={labelId}>
        {props.label}
      </div>
      <ul className={styles.list}>{props.children}</ul>
    </div>
  );
};

type ItemProps = {
  /** `ChatList.Link` を 1 つと、要るなら `ChatList.Action` を 1 つ */
  children: ReactNode;
};

export const Item = (props: ItemProps) => <li className={styles.item}>{props.children}</li>;

// 画面を移るには、ルーターのリンクで描かないと、ページを読み込み直してしまう。省くと素の a を描くので、render で必ず渡させる
type LinkProps = {
  /** TanStack Router の `Link` を 1 つ（`<Link to="/chats/$chatId" params={{ chatId }} />`）。開いている会話には、`Link` が `aria-current="page"` を付ける */
  render: ReactElement;
  /** 会話の名前。1 行に収まらなければ、末尾を薄くして切り、乗せたときに全部をツールチップで出す */
  children: string;
};

export const Link = (props: LinkProps) => {
  const nameRef = useRef<HTMLSpanElement>(null);
  const link = useRender({
    defaultTagName: "a",
    render: props.render,
    props: mergeProps<"a">(
      { className: styles.link },
      {
        children: (
          <span ref={nameRef} className={styles.name}>
            {props.children}
          </span>
        ),
      },
    ),
  });
  return (
    <Tooltip.Root
      onOpenChange={(isNextOpen, eventDetails) => {
        // 名前が全部見えているときは、同じ字をくり返して出さない
        if (isNextOpen && nameRef.current !== null && !isTruncated(nameRef.current)) {
          eventDetails.cancel();
        }
      }}
    >
      <Tooltip.Trigger render={link} />
      <Tooltip.Popup side="right">{props.children}</Tooltip.Popup>
    </Tooltip.Root>
  );
};

type ActionProps = {
  /** 会話の操作の Menu を 1 つ。押す部品は小さい IconButton にする */
  children: ReactElement;
};

export const Action = (props: ActionProps) => <div className={styles.action}>{props.children}</div>;

type EmptyProps = {
  /** 会話が 1 つも無いことと、次にすること（「新しい会話を始めると、ここに並びます」など） */
  children: ReactNode;
};

export const Empty = (props: EmptyProps) => <p className={styles.empty}>{props.children}</p>;
