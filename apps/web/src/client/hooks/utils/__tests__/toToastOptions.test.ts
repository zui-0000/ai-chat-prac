import { toToastOptions } from "../toToastOptions";

describe("toToastOptions", () => {
  test("type を省いた場合、default にし、消えるまでの時間と読み上げ方を既定に任せること", () => {
    const options = toToastOptions({ title: "保存しました" }, vi.fn());

    expect(options).toMatchObject({ type: "default", priority: undefined, timeout: undefined });
  });

  test("error の場合、閉じるまで残し、読み上げで割り込ませること", () => {
    const options = toToastOptions({ type: "error", title: "送信できませんでした" }, vi.fn());

    expect(options).toMatchObject({ type: "error", priority: "high", timeout: 0 });
  });

  test("省いた値も、出し直したときに前の値を消せるよう、キーを持たせること", () => {
    const options = toToastOptions({ title: "送信しました" }, vi.fn());

    expect(Object.keys(options)).toStrictEqual(
      expect.arrayContaining(["description", "priority", "timeout", "actionProps"]),
    );
  });

  test("action の場合、ボタンの字にし、押したら閉じてから渡した関数を呼ぶこと", () => {
    const onClick = vi.fn<() => void>();
    const close = vi.fn<() => void>();

    const options = toToastOptions(
      { title: "返答を受け取れませんでした", action: { label: "やり直す", onClick } },
      close,
    );
    options.actionProps?.onClick();

    expect(options.actionProps?.children).toBe("やり直す");
    expect(close).toHaveBeenCalledBefore(onClick);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
