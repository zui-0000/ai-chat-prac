import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HOOK = join(import.meta.dirname, "../pre-push");
const NO_COMMIT = "0".repeat(40);
// そのまま書くと、このファイルのプッシュも止まる
const FIGMA = ["figma", "com"].join(".");
const JIRA = ["example", "atlassian", "net"].join(".");

// 手元の git の設定（署名やフックなど）に左右されないようにする
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "test",
  GIT_AUTHOR_EMAIL: "test@example.com",
  GIT_COMMITTER_NAME: "test",
  GIT_COMMITTER_EMAIL: "test@example.com",
};

type TextCase = { case: string; text: string };

describe("pre-push", () => {
  let folder = "";
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: folder, env, encoding: "utf8" }).trim();
  const commit = (content: string | Uint8Array, message = "変更") => {
    writeFileSync(join(folder, "file"), content);
    git("add", "file");
    git("commit", "--quiet", "--message", message);
  };
  // git がプッシュのときに渡すのと同じ形で、フックを動かす
  const runHook = (localRef: string, localSha: string) =>
    spawnSync("/bin/sh", ["-e", HOOK, "origin"], {
      cwd: folder,
      env,
      input: `${localRef} ${localSha} refs/heads/a ${NO_COMMIT}\n`,
      encoding: "utf8",
    });
  const push = (ref = "HEAD") => runHook("refs/heads/a", git("rev-parse", ref));

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "pre-push-"));
    git("init", "--quiet");
  });
  afterEach(() => {
    rmSync(folder, { recursive: true });
  });

  test.each`
    case                          | text
    ${"Figma のファイル"}         | ${`https://www.${FIGMA}/design/key/name?node-id=1`}
    ${"Figma の埋め込み"}         | ${`https://embed.${FIGMA}/design/key`}
    ${"Figma のプロフィール"}     | ${`https://www.${FIGMA}/@team`}
    ${"Jira のサイト"}            | ${`https://${JIRA}/browse/A-1`}
    ${"大文字"}                   | ${`HTTPS://WWW.${FIGMA.toUpperCase()}/FILE/KEY`}
    ${"%2F で書いた"}             | ${`https://a.example/?url=https%3A%2F%2Fwww.${FIGMA}%2Fdesign%2Fkey`}
    ${"%252F で書いた"}           | ${`next=https%253A%252F%252Fwww.${FIGMA}%252Fdesign%252Fkey`}
    ${"%3D の後ろ"}               | ${`url%3D${FIGMA}%2Ffile%2Fkey`}
    ${"\\/ で書いた"}             | ${`"https:\\/\\/www.${FIGMA}\\/design\\/key"`}
    ${"\\\\/ で書いた"}           | ${`"https:\\\\/\\\\/www.${FIGMA}\\\\/design\\\\/key"`}
    ${"%20 の後ろ"}               | ${`?text=see%20${FIGMA}/design/key`}
    ${"\\u0022 の後ろ"}           | ${`\\u0022${FIGMA}/file/key\\u0022`}
    ${"@ を %40 で書いた"}        | ${`https://www.${FIGMA}/%40team`}
    ${"\\u002F で書いた"}         | ${`"https:\\u002F\\u002Fwww.${FIGMA}\\u002Fdesign\\u002Fkey"`}
    ${"\\n の後ろ"}               | ${`"a\\n${FIGMA}/file/key"`}
    ${"... の後ろ"}               | ${`see...www.${FIGMA}/design/key`}
    ${"- の後ろ"}                 | ${`-${FIGMA}/design/key`}
    ${"公式の案内と同じ行にある"} | ${`https://help.${FIGMA}/hc、https://${JIRA}/browse/A-1`}
  `("「$case」の URL を足した場合、止めること", ({ text }: TextCase) => {
    commit(`${text}\n`);

    expect(push().status).toBe(1);
  });

  test.each`
    case                        | text
    ${"ヘルプ"}                 | ${`https://help.${FIGMA}/hc/ja`}
    ${"開発者向けの文書"}       | ${`https://developers.${FIGMA}/docs`}
    ${"ブログ"}                 | ${`https://www.${FIGMA}/blog/a`}
    ${"名前の終わりが同じ別物"} | ${`https://not${FIGMA}/design/key`}
    ${"サイトの名前を伏せた例"} | ${`https://<サイト>.${JIRA.replace("example.", "")}/browse/A-1`}
    ${"ドメインだけ"}           | ${`${FIGMA} で作る`}
  `("「$case」を足した場合、通すこと", ({ text }: TextCase) => {
    commit(`${text}\n`);

    expect(push().status).toBe(0);
  });

  test("バイナリのファイルに URL がある場合、止めること", () => {
    commit(Buffer.from(`\0\x89PNG\n\0https://www.${FIGMA}/design/key\0`, "latin1"));

    expect(push().status).toBe(1);
  });

  test("バイナリのファイルで、URL のすぐ前が NUL の場合、止めること", () => {
    commit(Buffer.from(`\0name\0${FIGMA}/design/key\0`, "latin1"));

    expect(push().status).toBe(1);
  });

  test("コミットのメッセージに URL がある場合、止めること", () => {
    commit("a\n", `https://www.${FIGMA}/design/key を見て直す`);

    expect(push().status).toBe(1);
  });

  test("タグのメッセージに URL がある場合、止めること", () => {
    commit("a\n");
    git("tag", "--annotate", "v1", "--message", `https://www.${FIGMA}/design/key`);

    expect(push("v1").status).toBe(1);
  });

  test("タグを指すタグをプッシュし、内側のタグのメッセージに URL がある場合、止めること", () => {
    commit("a\n");
    git("tag", "--annotate", "v1", "--message", `https://www.${FIGMA}/design/key`);
    git("tag", "--annotate", "release", "v1", "--message", "公開");

    expect(push("release").status).toBe(1);
  });

  test("ブランチを消すプッシュの場合、通すこと", () => {
    commit(`https://${JIRA}/browse/A-1\n`);

    expect(runHook("(delete)", NO_COMMIT).status).toBe(0);
  });

  describe("マージ", () => {
    beforeEach(() => {
      commit("元\n");
      git("branch", "topic");
      commit(`https://${JIRA}/browse/A-1\n`);
      git("update-ref", "refs/remotes/origin/main", "HEAD");
      git("branch", "published");
      git("switch", "--quiet", "topic");
    });

    test("もう公開された URL を取り込むだけの場合、通すこと", () => {
      git("commit", "--quiet", "--allow-empty", "--message", "変更");
      git("merge", "--quiet", "--no-edit", "published");

      expect(push().status).toBe(0);
    });

    test("ぶつかった所を直すときに URL を足した場合、止めること", () => {
      commit("別\n");
      git("merge", "--quiet", "--no-commit", "--strategy", "ours", "published");
      commit(`https://www.${FIGMA}/design/key\n`, "取り込む");

      expect(push().status).toBe(1);
    });
  });

  test("足した URL をあとのコミットで消した場合、履歴に残るので止めること", () => {
    commit(`https://${JIRA}/browse/A-1\n`);
    commit("a\n");

    expect(push().status).toBe(1);
  });

  test("もうリモートにあるコミットの URL を消す場合、通すこと", () => {
    commit(`https://${JIRA}/browse/A-1\n`);
    git("update-ref", "refs/remotes/origin/main", "HEAD");
    commit("a\n");

    expect(push().status).toBe(0);
  });

  test("止めた場合、URL のあるコミットと、代わりに書くものを伝えること", () => {
    commit(`https://${JIRA}/browse/A-1\n`, "リンクを足す");

    const { stderr } = push();

    expect(stderr).toContain("リンクを足す");
    expect(stderr).toContain("チケットの番号を書いてください");
  });
});
