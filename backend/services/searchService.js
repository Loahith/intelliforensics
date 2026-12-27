// services/searchService.js - with pagination support
const { Contact } = require("../models/contactModel");
const { Call } = require("../models/callModel");
const { Message } = require("../models/messageModel");
const { Location } = require("../models/locationModel");
const { BrowserHistory } = require("../models/browserHistoryModel");
const { searchCase, hasIndex } = require("./vectorStoreService");

async function keywordSearch(caseId, { keyword, contact, dateFrom, dateTo, callType, platform, page = 1, limit = 50 }) {
  const skip = (Number(page) - 1) * Number(limit);
  const lim = Number(limit);

  const contactFilter = { case_id: caseId };
  if (keyword) contactFilter.$or = [{ name: { $regex: keyword, $options: "i" } }, { phone: { $regex: keyword, $options: "i" } }];
  if (contact) contactFilter.name = { $regex: contact, $options: "i" };

  const msgFilter = { case_id: caseId };
  if (keyword) msgFilter.content = { $regex: keyword, $options: "i" };
  if (platform) msgFilter.platform = platform;
  if (dateFrom || dateTo) {
    msgFilter.sent_at = {};
    if (dateFrom) msgFilter.sent_at.$gte = new Date(dateFrom);
    if (dateTo) msgFilter.sent_at.$lte = new Date(dateTo);
  }

  const callFilter = { case_id: caseId };
  if (callType) callFilter.call_type = callType;
  if (dateFrom || dateTo) {
    callFilter.call_time = {};
    if (dateFrom) callFilter.call_time.$gte = new Date(dateFrom);
    if (dateTo) callFilter.call_time.$lte = new Date(dateTo);
  }

  const locFilter = { case_id: caseId };
  if (keyword) locFilter.address = { $regex: keyword, $options: "i" };
  if (dateFrom || dateTo) {
    locFilter.recorded_at = {};
    if (dateFrom) locFilter.recorded_at.$gte = new Date(dateFrom);
    if (dateTo) locFilter.recorded_at.$lte = new Date(dateTo);
  }

  const bhFilter = { case_id: caseId };
  if (keyword) bhFilter.$or = [{ url: { $regex: keyword, $options: "i" } }, { title: { $regex: keyword, $options: "i" } }];
  if (dateFrom || dateTo) {
    bhFilter.visited_at = {};
    if (dateFrom) bhFilter.visited_at.$gte = new Date(dateFrom);
    if (dateTo) bhFilter.visited_at.$lte = new Date(dateTo);
  }

  const [
    contacts, contactsTotal,
    messages, messagesTotal,
    calls, callsTotal,
    locations, locationsTotal,
    browser_history, bhTotal,
  ] = await Promise.all([
    Contact.find(contactFilter).skip(skip).limit(lim).lean(),
    Contact.countDocuments(contactFilter),
    Message.find(msgFilter).sort({ sent_at: -1 }).skip(skip).limit(lim).lean(),
    Message.countDocuments(msgFilter),
    Call.find(callFilter).sort({ call_time: -1 }).skip(skip).limit(lim).lean(),
    Call.countDocuments(callFilter),
    Location.find(locFilter).sort({ recorded_at: -1 }).skip(skip).limit(lim).lean(),
    Location.countDocuments(locFilter),
    BrowserHistory.find(bhFilter).sort({ visited_at: -1 }).skip(skip).limit(lim).lean(),
    BrowserHistory.countDocuments(bhFilter),
  ]);

  return {
    contacts, contacts_total: contactsTotal,
    messages, messages_total: messagesTotal,
    calls, calls_total: callsTotal,
    locations, locations_total: locationsTotal,
    browser_history, browser_history_total: bhTotal,
    page: Number(page),
    limit: lim,
  };
}

async function semanticSearch(caseId, queryText, k = 10) {
  if (!hasIndex(caseId)) throw new Error("No evidence index found. Build the AI index first.");
  const chunks = await searchCase(caseId, queryText, k);
  return chunks.map((c) => ({ type: c.metadata.type, id: c.metadata.id, excerpt: c.text, relevance_distance: c.distance }));
}

module.exports = { keywordSearch, semanticSearch };
