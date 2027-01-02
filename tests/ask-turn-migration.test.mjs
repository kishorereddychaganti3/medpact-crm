import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const migrationUrl = new URL("../supabase/migrations/20270102000100_ask_idempotent_conversation_turns.sql", import.meta.url)
const sql = await readFile(migrationUrl, "utf8")

test("Ask security-definer RPCs use an empty search path", () => {
  const definitions = sql.split(/create or replace function /i).slice(1)
  assert.equal(definitions.length, 3)
  for (const definition of definitions) {
    assert.match(definition, /security definer\s+set search_path = ''/i)
  }
})

test("Ask retry claims reclaim only failed or expired processing turns", () => {
  assert.match(sql, /v_turn\.status = 'failed' or v_turn\.updated_at < now\(\) - interval '2 minutes'/i)
  assert.match(sql, /set status = 'processing', updated_at = now\(\)/i)
  assert.match(sql, /unique \(session_id, client_turn_id\)/i)
})

test("Ask completion preserves empty strings for non-null state columns", () => {
  for (const field of ["current_concern", "clinical_specialty", "preferred_city", "last_search_city", "last_search_specialty"]) {
    assert.match(sql, new RegExp(`coalesce\\(nullif\\(p_state->>'${field}', ''\\), ''\\)`, "i"))
  }
})

test("Ask turn failure RPC is restricted to service_role", () => {
  assert.match(sql, /create or replace function public\.fail_ask_chat_turn/i)
  assert.match(sql, /revoke all on function public\.fail_ask_chat_turn\(uuid\) from public, anon, authenticated/i)
  assert.match(sql, /grant execute on function public\.fail_ask_chat_turn\(uuid\) to service_role/i)
})
