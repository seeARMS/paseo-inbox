import assert from "node:assert/strict"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"

test("add() returns the replaced item as previous on a dedupe update", async () => {
  const home = await mkdtemp(join(tmpdir(), "paseo-inbox-test-"))
  process.env.PASEO_HOME = home
  try {
    const { add } = await import("../server/store.ts")
    const input = {
      title: "A?",
      body: "",
      source: null,
      links: [],
      actions: [],
      draft: null,
      dedupeKey: "k",
      agentId: "agent-1",
      agentTitle: null,
      workspaceId: null,
      cwd: null,
    }
    const first = await add(input)
    assert.equal(first.updated, false)
    assert.equal(first.previous, undefined)
    const second = await add({ ...input, title: "B?" })
    assert.equal(second.updated, true)
    assert.equal(second.previous?.title, "A?")
    assert.equal(second.previous?.revision, 0)
    assert.equal(second.item.revision, 1)
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})
