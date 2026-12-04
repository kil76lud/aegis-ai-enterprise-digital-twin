from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal

app = FastAPI(
    title="AEGIS AI API",
    version="1.0.0",
    description="Enterprise Cybersecurity Digital Twin"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DeviceStatus = Literal["normal", "warning", "critical"]

class StatusUpdate(BaseModel):
    status: DeviceStatus

BUILDINGS = [
    {"id": "bld-1", "name": "Edificio 1", "zone": "Norte"},
    {"id": "bld-2", "name": "Edificio 2", "zone": "Norte"},
    {"id": "bld-3", "name": "Edificio 3", "zone": "Norte"},
    {"id": "bld-4", "name": "Edificio 4", "zone": "Sur"},
    {"id": "bld-5", "name": "Edificio 5", "zone": "Sur"},
    {"id": "bld-6", "name": "Edificio 6", "zone": "Sur"},
]

DEVICES = [
    {"id": "dev-1", "name": "Sensor-01", "building_id": "bld-1", "type": "sensor", "ip_address": "10.0.1.10", "status": "normal", "anomaly_score": 0.05},
    {"id": "dev-2", "name": "Gateway-02", "building_id": "bld-2", "type": "gateway", "ip_address": "10.0.2.10", "status": "warning", "anomaly_score": 0.62},
    {"id": "dev-3", "name": "Firewall-03", "building_id": "bld-4", "type": "firewall", "ip_address": "10.0.4.10", "status": "critical", "anomaly_score": 0.94},
    {"id": "dev-4", "name": "Node-04", "building_id": "bld-5", "type": "server", "ip_address": "10.0.5.10", "status": "normal", "anomaly_score": 0.12},
]

@app.get("/api/v1/health")
def health_check():
    return {
        "status": "online",
        "service": "aegis-ai-backend",
        "version": "1.0.0"
    }

@app.get("/api/v1/dashboard/summary")
def dashboard_summary():
    anomalies = sum(1 for d in DEVICES if d["status"] == "warning")
    critical = sum(1 for d in DEVICES if d["status"] == "critical")
    return {
        "total_devices": 75,
        "traffic_events": len(DEVICES) * 120,
        "anomalies": anomalies,
        "critical_incidents": critical
    }

@app.get("/api/v1/buildings")
def get_buildings():
    return BUILDINGS

@app.get("/api/v1/devices")
def get_devices():
    return DEVICES

@app.patch("/api/v1/devices/{device_id}/status")
def update_device_status(device_id: str, payload: StatusUpdate):
    for device in DEVICES:
        if device["id"] == device_id:
            device["status"] = payload.status
            return device
    raise HTTPException(status_code=404, detail="Dispositivo no encontrado")
