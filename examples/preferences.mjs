// Can two shops save the same preference, then change their minds independently?
// Kislap Works, AI-assisted example with fictional shop IDs.
//
// In an empty test directory with Node 22 and npm:
//   npm install --save-exact mem0ai@3.3.1 better-sqlite3@12.11.1
//   node preferences.mjs
// Tested on Node 22.23.4 with network access disabled during execution.
// Dependency setup may require native build tools for better-sqlite3.
// All writes are explicit. This checks storage behavior, not recall quality
// or authorization. A real service must derive shop IDs from its own session.
import assert from "node:assert/strict";
process.env.MEM0_TELEMETRY = "false";
const { Memory } = await import("mem0ai/oss");

let modelCalls = 0;
const noModel = {
  async invoke() {
    modelCalls++;
    throw new Error("This example should never call a language model");
  }
};
// No search here. All documents can share the same placeholder vector.
const embeddings = {
  async embedQuery() { return [1, 0]; },
  async embedDocuments(texts) { return texts.map(() => [1, 0]); },
};

const memory = new Memory({
  disableHistory: true,
  vectorStore: {
    provider: "memory",
    config: { collectionName: "formats", dimension: 2, dbPath: ":memory:" },
  },
  embedder: { provider: "langchain", config: { model: embeddings, embeddingDims: 2 } },
  llm: { provider: "langchain", config: { model: noModel } },
});

async function preferences(shop) {
  // For this SDK version, add() takes userId and getAll() takes filters.user_id.
  const { results } = await memory.getAll({ filters: { user_id: shop } });
  return results.map(row => row.memory).sort();
}

const A = "shop-a";
const B = "shop-b";
const C = "shop-c";
const csv = "Send weekly orders as CSV.";
const excel = "Send weekly orders as XLSX.";
const tsv = "Send weekly orders as TSV.";

const { results: [first] } = await memory.add(csv, { userId: A, infer: false });
await memory.add(excel, { userId: B, infer: false });
const { results: [sameText] } = await memory.add(csv, { userId: C, infer: false });
assert.notEqual(first.id, sameText.id);
assert.deepEqual(await preferences(A), [csv]);
assert.deepEqual(await preferences(B), [excel]);
assert.deepEqual(await preferences(C), [csv]);
assert.deepEqual(await preferences("new-shop"), []);
console.log("Initial: A and C use CSV, B uses XLSX, new shop has none.");

await memory.update(first.id, { text: tsv });
assert.deepEqual(await preferences(A), [tsv]);
assert.deepEqual(await preferences(B), [excel]);
assert.deepEqual(await preferences(C), [csv]);
console.log("Correction: A uses TSV, B uses XLSX, C still uses CSV.");

await memory.delete(first.id);
assert.deepEqual(await preferences(A), []);
assert.deepEqual(await preferences(B), [excel]);
assert.deepEqual(await preferences(C), [csv]);
assert.equal(modelCalls, 0);
console.log("Removal: A has none, B uses XLSX, C uses CSV. No model calls.");
