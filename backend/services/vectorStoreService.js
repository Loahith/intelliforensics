// services/vectorStoreService.js
const fs = require("fs");
const path = require("path");
const faiss = require("faiss-node");
const { embedTexts, embedText } = require("../utils/localEmbeddings");
const { buildEvidenceChunks } = require("./evidenceTextBuilder");

const STORE_DIR = path.join(__dirname, "..", "vectorstore");
if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR, { recursive: true });

const EMBEDDING_DIM = 384; // all-MiniLM-L6-v2

function indexPath(caseId) { return path.join(STORE_DIR, `case_${caseId}.index`); }
function metaPath(caseId) { return path.join(STORE_DIR, `case_${caseId}.meta.json`); }

async function buildIndexForCase(caseId) {
  const chunks = await buildEvidenceChunks(caseId);
  if (chunks.length === 0) return { indexed: 0 };
  const vectors = await embedTexts(chunks.map((c) => c.text));
  const index = new faiss.IndexFlatL2(EMBEDDING_DIM);
  index.add(vectors.flat());
  index.write(indexPath(caseId));
  fs.writeFileSync(metaPath(caseId), JSON.stringify(chunks), "utf-8");
  return { indexed: chunks.length };
}

function hasIndex(caseId) {
  return fs.existsSync(indexPath(caseId)) && fs.existsSync(metaPath(caseId));
}

async function searchCase(caseId, queryText, k = 5) {
  if (!hasIndex(caseId)) throw new Error("No evidence index found for this case. Run the index build step first.");
  const index = faiss.IndexFlatL2.read(indexPath(caseId));
  const chunks = JSON.parse(fs.readFileSync(metaPath(caseId), "utf-8"));
  const queryVector = await embedText(queryText);
  const effectiveK = Math.min(k, chunks.length);
  const results = index.search(queryVector, effectiveK);
  return results.labels.map((label, i) => ({ ...chunks[label], distance: results.distances[i] }));
}

module.exports = { buildIndexForCase, searchCase, hasIndex };
