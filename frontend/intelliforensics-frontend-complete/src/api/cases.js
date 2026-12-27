// src/api/cases.js
import apiClient from "./client";

export const CasesApi = {
  list: () => apiClient.get("/cases").then((r) => r.data.data.cases),
  get: (id) => apiClient.get(`/cases/${id}`).then((r) => r.data.data.case),
  create: (payload) => apiClient.post("/cases", payload).then((r) => r.data.data.case),
  updateStatus: (id, status) => apiClient.patch(`/cases/${id}/status`, { status }).then((r) => r.data),
  evidenceSummary: (id) => apiClient.get(`/cases/${id}/evidence-summary`).then((r) => r.data.data.counts),
  upload: (id, file, evidenceType, onProgress) => {
    const formData = new FormData();
    formData.append("ufdrFile", file);
    if (evidenceType) formData.append("evidenceType", evidenceType);
    return apiClient.post(`/cases/${id}/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => { if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total)); },
    }).then((r) => r.data);
  },
};

export const SearchApi = {
  keyword: (caseId, params = {}) => apiClient.get(`/cases/${caseId}/search`, { params }).then((r) => r.data.data),
};

export const AiApi = {
  buildIndex: (caseId) => apiClient.post(`/cases/${caseId}/ai/build-index`).then((r) => r.data.data),
  chat: (caseId, question) => apiClient.post(`/cases/${caseId}/ai/chat`, { question }).then((r) => r.data.data),
  communicationAnalysis: (caseId) => apiClient.get(`/cases/${caseId}/ai/communication-analysis`).then((r) => r.data.data),
  suspiciousActivity: (caseId) => apiClient.get(`/cases/${caseId}/ai/suspicious-activity`).then((r) => r.data.data),
  behavioralAnalysis: (caseId) => apiClient.get(`/cases/${caseId}/ai/behavioral-analysis`).then((r) => r.data.data),
  timeline: (caseId) => apiClient.get(`/cases/${caseId}/ai/timeline`).then((r) => r.data.data),
  suspectRanking: (caseId) => apiClient.get(`/cases/${caseId}/ai/suspect-ranking`).then((r) => r.data.data),
};

export const GraphApi = { get: (caseId) => apiClient.get(`/cases/${caseId}/graph`).then((r) => r.data.data) };

export const ReportsApi = {
  generatePdf: (caseId) => apiClient.post(`/cases/${caseId}/reports/pdf`).then((r) => r.data.data),
  generateExcel: (caseId) => apiClient.post(`/cases/${caseId}/reports/excel`).then((r) => r.data.data),
  list: (caseId) => apiClient.get(`/cases/${caseId}/reports`).then((r) => r.data.data.reports),
  download: async (caseId, reportId, name = "report") => {
    const res = await apiClient.get(`/cases/${caseId}/reports/${reportId}/download`, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a"); a.href = url; a.setAttribute("download", name);
    document.body.appendChild(a); a.click(); a.remove(); window.URL.revokeObjectURL(url);
  },
};

export const NotesApi = {
  create: (caseId, payload) => apiClient.post(`/cases/${caseId}/notes`, payload).then((r) => r.data),
  list: (caseId, evidenceType, evidenceId) => apiClient.get(`/cases/${caseId}/notes`, { params: { evidenceType, evidenceId } }).then((r) => r.data.data.notes),
  delete: (caseId, noteId) => apiClient.delete(`/cases/${caseId}/notes/${noteId}`).then((r) => r.data),
};

export const AdminApi = {
  listUsers: () => apiClient.get("/admin/users").then((r) => r.data.data.users),
  setUserStatus: (id, isActive) => apiClient.patch(`/admin/users/${id}/status`, { isActive }).then((r) => r.data),
  listCases: () => apiClient.get("/admin/cases").then((r) => r.data.data.cases),
  assignCase: (id, assignedTo) => apiClient.patch(`/admin/cases/${id}/assign`, { assignedTo }).then((r) => r.data),
  listReports: () => apiClient.get("/admin/reports").then((r) => r.data.data.reports),
  listLogs: (limit = 100) => apiClient.get("/admin/logs", { params: { limit } }).then((r) => r.data.data.logs),
  aiUsage: () => apiClient.get("/admin/ai-usage").then((r) => r.data.data),
};

export const DashboardApi = {
  stats: () => apiClient.get("/dashboard/stats").then((r) => r.data.data),
};
