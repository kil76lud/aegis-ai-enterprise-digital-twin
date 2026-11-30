import { useEffect, useState } from "react";
import { Scene3D } from "./components/Scene3D";
import type { Device, DeviceStatus } from "./types/device";
import {
  getBuildings,
  getDashboardSummary,
  getDevices,
  updateDeviceStatus,
  type Building,
  type DashboardSummary,
} from "./services/api";

type Tab = "campus" | "devices" | "alerts";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("campus");
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setError(null);
      const [sumData, bldData, devData] = await Promise.all([
        getDashboardSummary(),
        getBuildings(),
        getDevices(),
      ]);
      setSummary(sumData);
      setBuildings(bldData);
      setDevices(devData);
    } catch {
      setError("No se pudo conectar con FastAPI en http://localhost:8000. Verifica que Uvicorn esté corriendo.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (deviceId: string, nextStatus: DeviceStatus) => {
    try {
      await updateDeviceStatus(deviceId, nextStatus);
      await loadData();
    } catch {
      setError("Error al actualizar el estado del dispositivo.");
    }
  };

  const alertDevices = devices.filter((d) => d.status === "warning" || d.status === "critical");
  const filteredDevices = devices.filter((d) => {
    if (filterStatus !== "all" && d.status !== filterStatus) return false;
    return true;
  });
  const buildingDevices = selectedBuilding
    ? devices.filter((d) => d.building_id === selectedBuilding)
    : devices;

  const navButtonStyle = (tab: Tab) => ({
    padding: "0.5rem 1rem",
    borderRadius: "6px",
    border: "1px solid #334155",
    background: activeTab === tab ? "#0284c7" : "#1e293b",
    color: "#f8fafc",
    cursor: "pointer",
    fontWeight: activeTab === tab ? "bold" : "normal",
  });

  return (
    <div style={{ padding: "1.25rem", fontFamily: "sans-serif", background: "#0f172a", color: "#f8fafc", minHeight: "100vh" }}>
      {/* Barra superior y Navegación */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", borderBottom: "1px solid #334155", paddingBottom: "1rem", marginBottom: "1rem" }}>
        <div>
          <h2 style={{ margin: 0 }}>AEGIS AI — Enterprise Digital Twin</h2>
          <small style={{ color: "#94a3b8" }}>Monitoreo de Ciberseguridad y Campus 3D</small>
        </div>

        <nav style={{ display: "flex", gap: "0.5rem" }}>
          <button style={navButtonStyle("campus")} onClick={() => setActiveTab("campus")}>
            Campus 3D
          </button>
          <button style={navButtonStyle("devices")} onClick={() => setActiveTab("devices")}>
            Dispositivos ({devices.length})
          </button>
          <button style={navButtonStyle("alerts")} onClick={() => setActiveTab("alerts")}>
            Alertas ({alertDevices.length})
          </button>
        </nav>
      </header>

      {error && (
        <div style={{ padding: "0.75rem", background: "#7f1d1d", color: "#fecaca", marginBottom: "1rem", borderRadius: "6px" }}>
          {error}
        </div>
      )}

      {/* Indicadores globales */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem", marginBottom: "1.25rem" }}>
        <div style={{ background: "#1e293b", padding: "0.75rem", borderRadius: "8px", border: "1px solid #334155" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Dispositivos totales</div>
          <div style={{ fontSize: "1.4rem", fontWeight: "bold" }}>{summary?.total_devices ?? "..."}</div>
        </div>
        <div style={{ background: "#1e293b", padding: "0.75rem", borderRadius: "8px", border: "1px solid #334155" }}>
          <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Eventos de tráfico</div>
          <div style={{ fontSize: "1.4rem", fontWeight: "bold" }}>{summary?.traffic_events ?? "..."}</div>
        </div>
        <div style={{ background: "#1e293b", padding: "0.75rem", borderRadius: "8px", border: "1px solid #334155" }}>
          <div style={{ fontSize: "0.8rem", color: "#fbbf24" }}>Anomalías (Warning)</div>
          <div style={{ fontSize: "1.4rem", fontWeight: "bold", color: "#fbbf24" }}>{summary?.anomalies ?? "..."}</div>
        </div>
        <div style={{ background: "#1e293b", padding: "0.75rem", borderRadius: "8px", border: "1px solid #334155" }}>
          <div style={{ fontSize: "0.8rem", color: "#f87171" }}>Incidentes críticos</div>
          <div style={{ fontSize: "1.4rem", fontWeight: "bold", color: "#f87171" }}>{summary?.critical_incidents ?? "..."}</div>
        </div>
      </div>

      {/* VISTA 1: CAMPUS 3D */}
      {activeTab === "campus" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div>
              <strong>Edificio seleccionado:</strong>{" "}
              <span style={{ color: "#38bdf8" }}>{selectedBuilding ?? "Todos (haz clic en un edificio 3D)"}</span>
            </div>
            {selectedBuilding && (
              <button
                onClick={() => setSelectedBuilding(null)}
                style={{ padding: "0.25rem 0.6rem", background: "#334155", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
              >
                Ver todos los edificios
              </button>
            )}
          </div>

          <div style={{ border: "1px solid #334155", borderRadius: "8px", overflow: "hidden", marginBottom: "1rem" }}>
            <Scene3D devices={devices} onSelectBuilding={setSelectedBuilding} />
          </div>

          <h3>
            {selectedBuilding
              ? `Dispositivos en ${buildings.find((b) => b.id === selectedBuilding)?.name ?? selectedBuilding}`
              : "Todos los dispositivos del campus"}
          </h3>
          <div style={{ display: "grid", gap: "0.5rem" }}>
            {buildingDevices.length === 0 ? (
              <p style={{ color: "#94a3b8" }}>No hay dispositivos asignados a este edificio.</p>
            ) : (
              buildingDevices.map((dev) => (
                <div
                  key={dev.id}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0.9rem", background: "#1e293b", borderRadius: "6px", border: "1px solid #334155" }}
                >
                  <div>
                    <strong>{dev.name}</strong> ({dev.ip_address}) — <code>{dev.building_id}</code>
                  </div>
                  <select
                    value={dev.status}
                    onChange={(e) => handleStatusChange(dev.id, e.target.value as DeviceStatus)}
                    style={{ padding: "0.3rem", borderRadius: "4px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }}
                  >
                    <option value="normal">normal</option>
                    <option value="warning">warning</option>
                    <option value="critical">critical</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* VISTA 2: INVENTARIO DE DISPOSITIVOS */}
      {activeTab === "devices" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3 style={{ margin: 0 }}>Inventario completo de dispositivos</h3>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{ padding: "0.4rem", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            >
              <option value="all">Todos los estados</option>
              <option value="normal">Normal</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div style={{ display: "grid", gap: "0.5rem" }}>
            {filteredDevices.map((dev) => (
              <div
                key={dev.id}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem", background: "#1e293b", borderRadius: "6px", border: "1px solid #334155" }}
              >
                <div>
                  <strong>{dev.name}</strong> · Tipo: {dev.type} · IP: <code>{dev.ip_address}</code> · Edificio: <code>{dev.building_id}</code> · Anomaly Score: <strong>{dev.anomaly_score}</strong>
                </div>
                <select
                  value={dev.status}
                  onChange={(e) => handleStatusChange(dev.id, e.target.value as DeviceStatus)}
                  style={{ padding: "0.3rem", borderRadius: "4px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }}
                >
                  <option value="normal">normal</option>
                  <option value="warning">warning</option>
                  <option value="critical">critical</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VISTA 3: ALERTAS E INCIDENTES */}
      {activeTab === "alerts" && (
        <div>
          <h3>Anomalías e Incidentes Activos</h3>
          {alertDevices.length === 0 ? (
            <p style={{ color: "#4ade80" }}>No hay anomalías ni incidentes críticos activos en este momento.</p>
          ) : (
            <div style={{ display: "grid", gap: "0.6rem" }}>
              {alertDevices.map((dev) => (
                <div
                  key={dev.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.8rem",
                    background: dev.status === "critical" ? "#450a0a" : "#451a03",
                    border: `1px solid ${dev.status === "critical" ? "#ef4444" : "#f59e0b"}`,
                    borderRadius: "6px",
                  }}
                >
                  <div>
                    <strong>[{dev.status.toUpperCase()}] {dev.name}</strong> — IP: <code>{dev.ip_address}</code> — Edificio: <code>{dev.building_id}</code> (Score: {dev.anomaly_score})
                  </div>
                  <button
                    onClick={() => handleStatusChange(dev.id, "normal")}
                    style={{ padding: "0.4rem 0.75rem", background: "#16a34a", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
                  >
                    Marcar como resuelto (Normal)
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
