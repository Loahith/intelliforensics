// services/reportService.js
const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");
const { CaseModel } = require("../models/caseModel");
const { ReportModel } = require("../models/reportModel");
const { reconstructTimeline } = require("./analysis/timelineReconstruction");
const { analyzeCommunication } = require("./analysis/communicationAnalysis");
const { detectSuspiciousActivity } = require("./analysis/suspiciousActivity");

const OUTPUT_DIR = path.join(__dirname, "..", "reports_output");
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

async function gatherReportData(caseId) {
  const caseRecord = await CaseModel.findById(caseId);
  if (!caseRecord) throw new Error("Case not found");
  const [communication, suspicious, timelineData] = await Promise.all([
    analyzeCommunication(caseId),
    detectSuspiciousActivity(caseId),
    reconstructTimeline(caseId),
  ]);
  return { caseRecord, communication, suspicious, timelineData };
}

async function generatePdfReport(caseId, generatedByUserId) {
  const { caseRecord, communication, suspicious, timelineData } = await gatherReportData(caseId);
  const filename = `report_case_${caseId}_${Date.now()}.pdf`;
  const filePath = path.join(OUTPUT_DIR, filename);
  const doc = new PDFDocument({ margin: 50 });
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  doc.fontSize(20).fillColor("#0d2840").text("IntelliForensics AI", { align: "center" });
  doc.fontSize(12).fillColor("#444").text("Investigation Report", { align: "center" });
  doc.moveDown(1);

  doc.fontSize(14).fillColor("#000").text("Case Summary", { underline: true });
  doc.fontSize(10).fillColor("#333");
  doc.text(`Case Number: ${caseRecord.case_number}`);
  doc.text(`Title: ${caseRecord.title}`);
  doc.text(`Status: ${caseRecord.status}`);
  doc.text(`Priority: ${caseRecord.priority}`);
  doc.text(`Risk Score: ${caseRecord.risk_score}/100`);
  doc.text(`Device: ${caseRecord.device_info || "N/A"}`);
  doc.text(`Description: ${caseRecord.description || "N/A"}`);
  doc.moveDown(1);

  doc.fontSize(14).text("Communication Analysis", { underline: true });
  doc.fontSize(10);
  doc.text(`Most contacted: ${communication.most_contacted.map((c) => `${c.name || c.phone} (${c.total_interactions})`).join(", ") || "None"}`);
  doc.text(`Communication spikes detected: ${communication.communication_spikes.length}`);
  doc.moveDown(1);

  doc.fontSize(14).text("Suspicious Activity & Risk Assessment", { underline: true });
  doc.fontSize(10);
  doc.text(`Flagged messages: ${suspicious.flagged_message_count} / ${suspicious.total_message_count}`);
  doc.text(`Risk score: ${suspicious.risk_score}/100`);
  if (suspicious.ai_summary) {
    doc.moveDown(0.3);
    doc.fillColor("#555").text(suspicious.ai_summary);
  }
  doc.moveDown(1);

  doc.fontSize(14).fillColor("#000").text("Investigation Timeline (excerpt)", { underline: true });
  doc.fontSize(9).fillColor("#333");
  timelineData.timeline.slice(0, 30).forEach((e) => {
    doc.text(`[${new Date(e.event_time).toLocaleString()}] (${e.type}) ${e.description}`);
  });
  if (timelineData.timeline.length > 30) {
    doc.text(`... and ${timelineData.timeline.length - 30} more events.`);
  }

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  const reportId = await ReportModel.create({
    caseId, generatedBy: generatedByUserId, reportType: "pdf", filePath: filename,
    summary: `Risk score ${suspicious.risk_score}, ${suspicious.flagged_message_count} flagged messages`,
  });

  return { reportId, filePath, filename };
}

async function generateExcelReport(caseId, generatedByUserId) {
  const { caseRecord, communication, suspicious, timelineData } = await gatherReportData(caseId);
  const workbook = new ExcelJS.Workbook();

  const summarySheet = workbook.addWorksheet("Case Summary");
  summarySheet.columns = [{ header: "Field", key: "field", width: 25 }, { header: "Value", key: "value", width: 60 }];
  summarySheet.addRows([
    { field: "Case Number", value: caseRecord.case_number },
    { field: "Title", value: caseRecord.title },
    { field: "Status", value: caseRecord.status },
    { field: "Priority", value: caseRecord.priority },
    { field: "Risk Score", value: caseRecord.risk_score },
    { field: "Device", value: caseRecord.device_info || "N/A" },
  ]);

  const contactsSheet = workbook.addWorksheet("Most Contacted");
  contactsSheet.columns = [
    { header: "Name", key: "name", width: 25 }, { header: "Phone", key: "phone", width: 20 },
    { header: "Calls", key: "call_count", width: 10 }, { header: "Messages", key: "message_count", width: 10 },
    { header: "Total", key: "total_interactions", width: 10 },
  ];
  contactsSheet.addRows(communication.most_contacted);

  const flaggedSheet = workbook.addWorksheet("Flagged Messages");
  flaggedSheet.columns = [
    { header: "Contact", key: "contact_name", width: 20 }, { header: "Content", key: "content", width: 50 },
    { header: "Sent At", key: "sent_at", width: 20 }, { header: "Categories", key: "categories", width: 20 },
  ];
  flaggedSheet.addRows(suspicious.flagged_messages.map((m) => ({ ...m, categories: m.categories.join(", ") })));

  const timelineSheet = workbook.addWorksheet("Timeline");
  timelineSheet.columns = [
    { header: "Time", key: "event_time", width: 20 }, { header: "Type", key: "type", width: 15 },
    { header: "Description", key: "description", width: 60 },
  ];
  timelineSheet.addRows(timelineData.timeline);

  const filename = `report_case_${caseId}_${Date.now()}.xlsx`;
  const filePath = path.join(OUTPUT_DIR, filename);
  await workbook.xlsx.writeFile(filePath);

  const reportId = await ReportModel.create({
    caseId, generatedBy: generatedByUserId, reportType: "excel", filePath: filename,
    summary: `Risk score ${suspicious.risk_score}, ${suspicious.flagged_message_count} flagged messages`,
  });

  return { reportId, filePath, filename };
}

module.exports = { generatePdfReport, generateExcelReport, OUTPUT_DIR };
