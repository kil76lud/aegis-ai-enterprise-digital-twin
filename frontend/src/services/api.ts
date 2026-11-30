import axios from "axios";
import type { Device, DeviceStatus } from "../types/device";

export interface DashboardSummary {
  total_devices: number;
  traffic_events: number;
  anomalies: number;
  critical_incidents: number;
}

export interface Building {
  id: string;
  name: string;
  zone?: string;
}

export const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ??
    "http://localhost:8000/api/v1",
  timeout: 10000,
});

export async function getHealth() {
  const response = await api.get("/health");
  return response.data;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const response = await api.get("/dashboard/summary");
  return response.data;
}

export async function getBuildings(): Promise<Building[]> {
  const response = await api.get("/buildings");
  return response.data;
}

export async function getDevices(): Promise<Device[]> {
  const response = await api.get("/devices");
  return response.data;
}

export async function updateDeviceStatus(
  deviceId: string,
  status: DeviceStatus
): Promise<Device> {
  const response = await api.patch(`/devices/${deviceId}/status`, { status });
  return response.data;
}
