import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Device, DeviceStatus } from "../types/device";

interface Scene3DProps {
  devices: Device[];
  onSelectBuilding?: (buildingId: string) => void;
}

const BUILDINGS = [
  { id: "bld-1", name: "Edificio 1", position: [-6, 1.5, -3] as [number, number, number], size: [2.5, 3, 2.5] as [number, number, number] },
  { id: "bld-2", name: "Edificio 2", position: [0, 2, -3] as [number, number, number], size: [2.5, 4, 2.5] as [number, number, number] },
  { id: "bld-3", name: "Edificio 3", position: [6, 1.5, -3] as [number, number, number], size: [2.5, 3, 2.5] as [number, number, number] },
  { id: "bld-4", name: "Edificio 4", position: [-6, 2.5, 3] as [number, number, number], size: [2.5, 5, 2.5] as [number, number, number] },
  { id: "bld-5", name: "Edificio 5", position: [0, 1.5, 3] as [number, number, number], size: [2.5, 3, 2.5] as [number, number, number] },
  { id: "bld-6", name: "Edificio 6", position: [6, 2, 3] as [number, number, number], size: [2.5, 4, 2.5] as [number, number, number] },
];

function getStatusColor(status: DeviceStatus): string {
  switch (status) {
    case "critical":
      return "#ef4444";
    case "warning":
      return "#f59e0b";
    case "normal":
    default:
      return "#22c55e";
  }
}

export function Scene3D({ devices, onSelectBuilding }: Scene3DProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    onSelectBuilding?.(id);
  };

  return (
    <div style={{ width: "100%", height: "70vh" }}>
      <Canvas camera={{ position: [10, 9, 12], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 15, 10]} intensity={1.2} />
        <gridHelper args={[24, 24]} />
        <OrbitControls makeDefault />

        {BUILDINGS.map((bld) => {
          const isSelected = selectedId === bld.id;
          const bldDevices = devices.filter((d) => d.building_id === bld.id);

          return (
            <group key={bld.id}>
              <mesh
                position={bld.position}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelect(bld.id);
                }}
              >
                <boxGeometry args={bld.size} />
                <meshStandardMaterial
                  color={isSelected ? "#38bdf8" : "#64748b"}
                  transparent
                  opacity={0.75}
                />
              </mesh>

              {bldDevices.map((dev, idx) => (
                <mesh
                  key={dev.id}
                  position={[
                    bld.position[0] + (idx - (bldDevices.length - 1) / 2) * 0.7,
                    1,
                    bld.position[2],
                  ]}
                >
                  <sphereGeometry args={[0.3, 16, 16]} />
                  <meshStandardMaterial color={getStatusColor(dev.status)} />
                </mesh>
              ))}
            </group>
          );
        })}
      </Canvas>
    </div>
  );
}
