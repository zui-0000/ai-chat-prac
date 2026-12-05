#!/usr/bin/env bash
set -euo pipefail

tmp=$(mktemp -d)
gh api "repos/$REPO/pulls/$PR" >"$tmp/pr.json"
gh api "repos/$REPO/pulls/comments/$COMMENT_ID" >"$tmp/comment.json"
gh api --paginate "repos/$REPO/pulls/$PR/comments" --jq '.[]' >"$tmp/comments.jsonl"

# ほかの人のコメントに仕込まれた指示を、Claude に読ませないため
jq -n \
  --argjson owner "$OWNER_ID" \
  --arg reviewer "$REVIEWER_BOT" \
  --slurpfile pr "$tmp/pr.json" \
  --slurpfile comment "$tmp/comment.json" \
  --slurpfile comments "$tmp/comments.jsonl" '
  def trusted: .user.id == $owner or (.user.type == "Bot" and (.user.login == "github-actions[bot]" or .user.login == $reviewer));
  $pr[0] as $pr
  | $comment[0] as $comment
  # GitHub は返事への返事を作らないので、スレッドは先頭のコメントと、それへの返事でできている
  | ($comment.in_reply_to_id // $comment.id) as $root
  | [$comments[]
      | select(.id != $comment.id and (.id == $root or .in_reply_to_id == $root))
      | select(trusted)]
    | sort_by(.created_at)
    | map({author: .user.login, created_at, body}) as $thread
  # 直して聞いた質問は、スレッドの途中にある。30 件に切っても質問の前の流れが残るよう、前とあとで分ける
  | {
      pull_request: {
        number: $pr.number,
        title: (if $pr.user.id == $owner then $pr.title else null end),
        body: (if $pr.user.id == $owner then $pr.body else null end),
        base: $pr.base.ref
      },
      question: ($comment | {body, path, line: (.line // .original_line), diff_hunk, created_at}),
      history: [$thread[] | select(.created_at <= $comment.created_at)] | .[-30:],
      later: [$thread[] | select(.created_at > $comment.created_at)] | .[:30]
    }' >"$OUT"
