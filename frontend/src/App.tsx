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

export default function App() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<string>("Ninguno");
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

  return (
    <div style={{ padding: "1rem", fontFamily: "sans-serif" }}>
      <h2>AEGIS AI — Día 6: Integración inicial</h2>

      {error && (
        <div style={{ padding: "0.75rem", background: "#fee2e2", color: "#991b1b", marginBottom: "1rem", borderRadius: "6px" }}>
          {error}
        </div>
      )}

      {/* Indicadores del dashboard */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
        <div><strong>Dispositivos totales:</strong> {summary?.total_devices ?? "..."}</div>
        <div><strong>Eventos de tráfico:</strong> {summary?.traffic_events ?? "..."}</div>
        <div><strong>Anomalías:</strong> {summary?.anomalies ?? "..."}</div>
        <div><strong>Incidentes críticos:</strong> {summary?.critical_incidents ?? "..."}</div>
      </div>

      <p>
        <strong>Edificio seleccionado:</strong> {selectedBuilding} |{" "}
        <strong>Edificios desde API:</strong> {buildings.map((b) => b.name).join(", ") || "Cargando..."}
      </p>

      {/* Escena 3D */}
      <Scene3D devices={devices} onSelectBuilding={setSelectedBuilding} />

      {/* Lista de dispositivos y prueba de cambio de estado */}
      <h3 style={{ marginTop: "1rem" }}>Dispositivos de prueba</h3>
      <div style={{ display: "grid", gap: "0.5rem" }}>
        {devices.map((dev) => (
          <div
            key={dev.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.5rem 0.75rem",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
            }}
          >
            <div>
              <strong>{dev.name}</strong> ({dev.ip_address}) — Edificio: <code>{dev.building_id}</code> — Estado actual: <strong>{dev.status}</strong>
            </div>
            <select
              value={dev.status}
              onChange={(e) => handleStatusChange(dev.id, e.target.value as DeviceStatus)}
            >
              <option value="normal">normal</option>
              <option value="warning">warning</option>
              <option value="critical">critical</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
