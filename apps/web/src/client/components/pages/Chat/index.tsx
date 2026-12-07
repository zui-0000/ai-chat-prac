import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { client, orpc } from "#/client/api/orpc.ts";

// TODO: チャット画面に置き換える。今は oRPC の一覧・作成・ストリーミングの疎通確認用
export const ChatPage = () => {
  const queryClient = useQueryClient();
  const messages = useQuery(orpc.message.list.queryOptions());
  const createMessage = useMutation(
    orpc.message.create.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: orpc.message.list.key() }),
    }),
  );
  const [reply, setReply] = useState("");

  const handleStreamReply = async () => {
    setReply("");
    for await (const { delta } of await client.chat.stream({ prompt: "こんにちは" })) {
      setReply((previousReply) => previousReply + delta);
    }
  };

  return (
    <main>
      <h1>AI チャット</h1>
      <button
        type="button"
        onClick={() => createMessage.mutate({ text: `メッセージ ${Date.now()}` })}
      >
        メッセージを足す
      </button>
      <ul>
        {messages.data?.map((message) => (
          <li key={message.id}>{message.text}</li>
        ))}
      </ul>
      <button type="button" onClick={handleStreamReply}>
        返答を流す
      </button>
      <p aria-live="polite">{reply}</p>
    </main>
  );
};
