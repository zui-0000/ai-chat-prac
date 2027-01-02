import { mergeProps } from "@base-ui/react/merge-props";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { useRender } from "@base-ui/react/use-render";
import { ClockIcon, LoaderCircleIcon } from "lucide-react";
import { useRef, type ReactElement, type ReactNode } from "react";

import * as Tooltip from "~/components/ui/Tooltip";

import { useElapsedSeconds } from "./hooks/useElapsedSeconds";
import { isTruncated } from "./utils/isTruncated";
import { toDurationLabel } from "./utils/toDurationLabel";
import { toElapsedLabel } from "./utils/toElapsedLabel";

import styles from "./index.module.css";

type RootProps = {
  /** 一覧の名前（「会話」など）。読み上げで、どのナビゲーションかを伝える */
  "aria-label": string;
  /** `ChatList.Item` を、上に出したい順に並べて渡す */
  children: ReactNode;
};

export const Root = (props: RootProps) => (
  <nav className={styles.root} aria-label={props["aria-label"]}>
    <Tooltip.Provider>
      <ScrollArea.Root className={styles.scrollArea}>
        <ScrollArea.Viewport className={styles.viewport}>
          <ScrollArea.Content className={styles.content}>
            <ul className={styles.list}>{props.children}</ul>
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar className={styles.scrollbar}>
          <ScrollArea.Thumb className={styles.thumb} />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </Tooltip.Provider>
  </nav>
);

type ItemProps = {
  /** `ChatList.Link` を 1 つと、要るなら `ChatList.Action` を 1 つ */
  children: ReactNode;
};

export const Item = (props: ItemProps) => <li className={styles.item}>{props.children}</li>;

// Link の props。
// 画面を移るには、ルーターのリンクで描かないと、ページを読み込み直してしまう。省くと素の a を描くので、render で必ず渡させる
type LinkProps = {
  /** TanStack Router の `Link` を 1 つ（`<Link to="/chats/$chatId" params={{ chatId }} />`）。開いている会話には、`Link` が `aria-current="page"` を付ける */
  render: ReactElement;
  /** 会話の名前。1 行に収まらなければ末尾を切り、乗せたときに全部をツールチップで出す */
  children: string;
  /** 名前の右に小さく出す返答の時間。返答中は `ChatList.Responding`、終わったあとは `ChatList.Duration` */
  duration?: ReactElement;
  /** 名前の下の段に小さく出す補足。左に `ChatList.Time`、要るなら右に発言の数などを 1 つ、要素に分けて渡す。読み上げでは名前に続けて読むので、アイコンだけにせず字を添える */
  meta?: ReactNode;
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
          <>
            <span className={styles.heading}>
              <span ref={nameRef} className={styles.name}>
                {props.children}
              </span>
              {props.duration}
            </span>
            {props.meta !== undefined && <span className={styles.meta}>{props.meta}</span>}
          </>
        ),
      },
    ),
  });
  return (
    // ツールチップは行の操作のボタンの上に出るので、乗せても開いたままにせず、ボタンを押せるようにする
    <Tooltip.Root
      disableHoverablePopup
      onOpenChange={(isNextOpen, eventDetails) => {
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

type RespondingProps = {
  /** 返答を作り始めた時刻。ここからの時間を、1 秒ごとに進めて出す */
  startedAt: Date;
};

export const Responding = (props: RespondingProps) => {
  const elapsedSeconds = useElapsedSeconds(props.startedAt);
  return (
    <span className={styles.duration}>
      <LoaderCircleIcon className={styles.spinner} />
      {/* 進んでいる時間は読ませない。読ませると、1 秒ごとに読み上げの名前が変わるため */}
      <span aria-hidden="true">{toElapsedLabel(elapsedSeconds)}</span>
      <span className={styles.visuallyHidden}>返答中</span>
    </span>
  );
};

type DurationProps = {
  /** 返答を作り始めた時刻 */
  startedAt: Date;
  /** 返答が終わった・止めた・失敗した時刻 */
  finishedAt: Date;
};

export const Duration = (props: DurationProps) => (
  <span className={styles.duration}>
    {/* 末尾に空白を置く。読み上げで、続く時間とつながらないようにするため */}
    <span className={styles.visuallyHidden}>返答にかかった時間 </span>
    {toDurationLabel(props.finishedAt.getTime() - props.startedAt.getTime())}
  </span>
);

// Time の props。
// アイコンは読み上げられないので、時計から替えるときは、何のアイコンかを読み上げる字も必ず渡させる
type TimeProps = {
  /** 最後に話した時刻（「12分前」など） */
  children: string;
} & (
  | { statusIcon?: undefined; statusLabel?: undefined }
  | {
      /** 時計の代わりに出すアイコン（対応済みならチェック） */
      statusIcon: ReactElement;
      /** アイコンの代わりに読み上げる字（「対応済み」など） */
      statusLabel: string;
    }
);

export const Time = (props: TimeProps) => (
  <span>
    {props.statusIcon ?? <ClockIcon />}
    {/* 末尾に空白を置く。読み上げで、続く字とつながらないようにするため */}
    {props.statusLabel !== undefined && (
      <span className={styles.visuallyHidden}>{props.statusLabel} </span>
    )}
    {props.children}
  </span>
);

type ActionProps = {
  /** 会話の操作の Menu を 1 つ。押す部品は小さい IconButton にする */
  children: ReactElement;
};

export const Action = (props: ActionProps) => <div className={styles.action}>{props.children}</div>;

type EmptyProps = {
  /** 会話が 1 つも無いことと、次にすること（「新しい会話を始めると、ここに並びます」など） */
  children: ReactNode;
};

/** 会話が 1 つも無いときに、`ChatList.Root` の代わりに置く。`Root` の中には入れない */
export const Empty = (props: EmptyProps) => <p className={styles.empty}>{props.children}</p>;
