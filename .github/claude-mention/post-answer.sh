#!/usr/bin/env bash
set -euo pipefail

post() {
  gh api "repos/$REPO/pulls/$PR/comments/$ROOT_ID/replies" --input - >/dev/null
}

reply() {
  jq -n --arg body "$1" '{body: $body}' | post
}

if [[ ${CLAUDE:-} != success ]]; then
  reply "答えられませんでした。Actions のログを確かめてください。"
  echo "::error::Claude のステップが成功していない"
  exit 1
fi

# 秘密の値を含むジョブの outputs は GitHub が落とすので、結果が空で届くことがある
if ! jq -e '.body | type == "string" and length > 0' <<<"${RESULT:-}" >/dev/null 2>&1; then
  reply "答えを受け取れませんでした。Actions のログを確かめてください。"
  echo "::error::答えが空か、JSON として読めない"
  exit 1
fi

# GitHub のコメントは 65536 文字までで、超えると書き込みが断られる
jq '{body: (.body | if length > 60000 then .[:60000] + "\n\n（長すぎるので、ここで切りました）" else . end)}' <<<"$RESULT" | post
