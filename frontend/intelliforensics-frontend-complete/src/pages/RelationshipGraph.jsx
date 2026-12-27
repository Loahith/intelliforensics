// src/pages/RelationshipGraph.jsx
import { useState, useEffect, useMemo } from "react";
import ReactFlow, {
  Background, Controls, useNodesState, useEdgesState, MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { Network, ShieldAlert, X, User } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import CasePicker from "../components/ui/CasePicker";
import Panel from "../components/ui/Panel";
import { Loading, Empty, ErrorBanner } from "../components/ui/States";
import { GraphApi } from "../api/cases";

function layoutNodes(rawNodes) {
  const device = rawNodes.find((n) => n.id === "device-owner");
  const contacts = rawNodes.filter((n) => n.id !== "device-owner");
  const radius = Math.max(240, contacts.length * 36);
  const positioned = [];

  if (device) {
    positioned.push({
      id: device.id,
      data: { ...device.data, label: device.data.label, isDevice: true },
      position: { x: 400, y: 320 },
      style: {
        background: "#14b8a6",
        border: "2px solid #047857",
        color: "#0b1220",
        borderRadius: 12,
        padding: "10px 14px",
        fontSize: 12,
        fontWeight: 600,
        boxShadow: "0 4px 12px rgba(5,150,105,0.22)",
      },
    });
  }

  contacts.forEach((n, i) => {
    const angle = (2 * Math.PI * i) / Math.max(contacts.length, 1);
    const isSuspect = n.data.isSuspect || n.data.riskScore > 50;
    positioned.push({
      id: n.id,
      data: { ...n.data, label: `${n.data.label}${n.data.phone ? `\n${n.data.phone}` : ""}`, displayName: n.data.label, isSuspect },
      position: { x: 400 + radius * Math.cos(angle), y: 320 + radius * Math.sin(angle) },
      style: {
        background: isSuspect ? "#261019" : "#0b1220",
        border: `1.5px solid ${isSuspect ? "#fb7185" : "#1e293b"}`,
        color: isSuspect ? "#fda4af" : "#f1f5f9",
        borderRadius: 10,
        padding: "8px 12px",
        fontSize: 11,
        fontWeight: 500,
        whiteSpace: "pre-line",
        textAlign: "center",
        boxShadow: "0 2px 6px rgba(15,23,42,0.06)",
      },
    });
  });
  return positioned;
}

function layoutEdges(rawEdges) {
  return rawEdges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    animated: e.weight > 5,
    style: { stroke: e.weight > 5 ? "#14b8a6" : "#94a3b8", strokeWidth: e.weight > 5 ? 2 : 1.5 },
    labelStyle: { fill: "#475569", fontSize: 10, fontWeight: 500 },
    labelBgStyle: { fill: "#0b1220", fillOpacity: 0.9 },
    markerEnd: { type: MarkerType.ArrowClosed, color: e.weight > 5 ? "#14b8a6" : "#94a3b8" },
  }));
}

export default function RelationshipGraph() {
  const [caseId, setCaseId] = useState("");
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suspectsOnly, setSuspectsOnly] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!caseId) return;
    setLoading(true);
    setError("");
    setSelectedNode(null);
    GraphApi.get(caseId)
      .then((data) => {
        setGraphData(data);
        setNodes(layoutNodes(data.nodes));
        setEdges(layoutEdges(data.edges));
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load graph"))
      .finally(() => setLoading(false));
  }, [caseId, setNodes, setEdges]);

  const visibleNodes = useMemo(() => {
    if (!suspectsOnly) return nodes;
    return nodes.filter((n) => n.data.isDevice || n.data.isSuspect);
  }, [nodes, suspectsOnly]);

  const visibleEdges = useMemo(() => {
    if (!suspectsOnly) return edges;
    const ids = new Set(visibleNodes.map((n) => n.id));
    return edges.filter((e) => ids.has(e.source) && ids.has(e.target));
  }, [edges, visibleNodes, suspectsOnly]);

  return (
    <AppShell title="Relationship Map" subtitle="Interactive communication network between the device owner and contacts">
      <CasePicker value={caseId} onChange={setCaseId} />
      <ErrorBanner message={error} onDismiss={() => setError("")} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        <div className={selectedNode ? "lg:col-span-3" : "lg:col-span-4"}>
          <Panel
            title="Communication Network"
            action={
              <div className="flex flex-wrap items-center gap-2">
                {graphData?.key_suspects?.length > 0 && (
                  <span className="flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-200">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {graphData.key_suspects.length} suspect(s)
                  </span>
                )}
                <div className="flex rounded-lg bg-ink-800 p-0.5">
                  <button
                    onClick={() => setSuspectsOnly(false)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${!suspectsOnly ? "bg-[#0e1627] text-white shadow-sm" : "text-ink-400 hover:text-ink-100"}`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setSuspectsOnly(true)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${suspectsOnly ? "bg-[#0e1627] text-rose-200 shadow-sm" : "text-ink-400 hover:text-ink-100"}`}
                  >
                    Suspects
                  </button>
                </div>
              </div>
            }
          >
            {loading ? (
              <Loading label="Building relationship graph..." />
            ) : !graphData || graphData.nodes.length <= 1 ? (
              <Empty label="No contact relationships found. Upload evidence first." />
            ) : (
              <div style={{ height: "540px" }} className="overflow-hidden rounded-xl border border-ink-700 bg-ink-950">
                <ReactFlow
                  nodes={visibleNodes}
                  edges={visibleEdges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onNodeClick={(_, node) => setSelectedNode(node)}
                  fitView
                  proOptions={{ hideAttribution: true }}
                >
                  <Background color="#1e293b" gap={20} size={1} />
                  <Controls />
                </ReactFlow>
              </div>
            )}
          </Panel>
        </div>

        {selectedNode && (
          <Panel
            title="Node Details"
            action={
              <button onClick={() => setSelectedNode(null)} className="rounded p-1 text-ink-400 hover:bg-ink-800 hover:text-ink-100">
                <X className="h-4 w-4" />
              </button>
            }
          >
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <div className={`flex h-9 w-9 items-center justify-center rounded-full ${selectedNode.data.isSuspect ? "bg-rose-500/20 text-rose-200" : "bg-teal-500/20 text-signal-dim"}`}>
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-ink-100">{selectedNode.data.displayName || selectedNode.data.label}</p>
                  <p className="text-xs text-ink-400">{selectedNode.data.isDevice ? "Primary Device Owner" : "Contact"}</p>
                </div>
              </div>

              {selectedNode.data.phone && (
                <div className="rounded-lg bg-ink-800/70 px-3 py-2">
                  <p className="mono-tag text-ink-400">Phone</p>
                  <p className="font-mono text-xs text-ink-100">{selectedNode.data.phone}</p>
                </div>
              )}

              {typeof selectedNode.data.riskScore === "number" && (
                <div className="rounded-lg bg-ink-800/70 px-3 py-2">
                  <p className="mono-tag text-ink-400">Risk Score</p>
                  <p className={`text-sm font-bold ${selectedNode.data.riskScore >= 70 ? "text-rose-300" : selectedNode.data.riskScore >= 40 ? "text-amber-300" : "text-teal-300"}`}>
                    {selectedNode.data.riskScore} / 100
                  </p>
                </div>
              )}

              {selectedNode.data.isSuspect && (
                <div className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-200">
                  Flagged as a suspect in this case.
                </div>
              )}
            </div>
          </Panel>
        )}
      </div>

      <p className="mt-3 flex items-center gap-2 text-xs text-ink-400">
        <Network className="h-3.5 w-3.5" />
        Click any node for details. Drag to pan/zoom. Rose nodes = suspects or risk &gt; 50. Animated emerald edges = high-frequency contact.
      </p>
    </AppShell>
  );
}
