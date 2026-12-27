// services/ragService.js
const { searchCase, hasIndex, buildIndexForCase } = require("./vectorStoreService");
const { generateText } = require("../utils/groqClient");
const { AiAnalysisModel } = require("../models/aiAnalysisModel");

function buildPrompt(question, retrievedChunks) {
  const context = retrievedChunks.map((c) => `[${c.metadata.type.toUpperCase()}] ${c.text}`).join("\n");
  return `You are a senior forensic investigator AI. You have been given evidence extracted from a mobile device.

EVIDENCE:
${context}

INVESTIGATOR QUESTION:
${question}

STRICT RULES:
- NEVER use citation numbers like [1], [2], [3] in your answer
- NEVER mention "evidence excerpts" or "based on the evidence excerpts"
- Answer DIRECTLY as a forensic investigator speaking to another investigator
- If the question asks for a table, respond with a proper markdown table
- If the question asks briefly, answer in 1-2 sentences only
- If the question asks for a list, use a clean bullet list
- Use real names, phone numbers, locations from the evidence
- If something is suspicious, flag it clearly with the word ALERT
- Never say "I cannot determine" — always give the most useful answer possible

ANSWER:`;
}

async function askCaseQuestion(caseId, question) {
  if (!hasIndex(caseId)) {
    const built = await buildIndexForCase(caseId);
    if (built.indexed === 0) {
      return { answer: "No evidence has been uploaded for this case yet. Upload UFDR data first.", sources: [] };
    }
  }
  const retrievedChunks = await searchCase(caseId, question, 8);
  if (retrievedChunks.length === 0) {
    return { answer: "No evidence has been indexed for this case yet. Upload UFDR data and build the index first.", sources: [] };
  }
  const answer = await generateText(buildPrompt(question, retrievedChunks), { temperature: 0.3, maxOutputTokens: 1024 });
  await AiAnalysisModel.save({ caseId, analysisType: "chatbot_query", inputSummary: question, resultJson: { answer, sources: retrievedChunks.map((c) => c.metadata) } });
  return { answer, sources: retrievedChunks.map((c) => ({ ...c.metadata, excerpt: c.text })) };
}

module.exports = { askCaseQuestion };
