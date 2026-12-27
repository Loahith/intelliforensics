// utils/localEmbeddings.js
let embedderPromise = null;

async function getEmbedder() {
  if (!embedderPromise) {
    embedderPromise = import("@xenova/transformers").then(({ pipeline }) =>
      pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2")
    );
  }
  return embedderPromise;
}

async function embedText(text) {
  const embedder = await getEmbedder();
  const output = await embedder(text.slice(0, 8000), { pooling: "mean", normalize: true });
  return Array.from(output.data);
}

async function embedTexts(texts) {
  const embedder = await getEmbedder();
  const vectors = [];
  for (const t of texts) {
    const output = await embedder(t.slice(0, 8000), { pooling: "mean", normalize: true });
    vectors.push(Array.from(output.data));
  }
  return vectors;
}

module.exports = { embedText, embedTexts };
