export type DeviceStatus =
  | "normal"
  | "warning"
  | "critical";

export interface Device {
  id: string;
  name: string;
  building_id: string;
  type: string;
  ip_address: string;
  status: DeviceStatus;
  anomaly_score: number | null;
}
