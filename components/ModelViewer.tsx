"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  PerspectiveCamera,
  Environment,
  Grid,
  Center,
  useGLTF,
} from "@react-three/drei";
import { Mesh } from "three";

// Component to display a 3D model
function Model({ url }: { url?: string }) {
  const meshRef = useRef<Mesh>(null);

  // If a URL is provided, load the GLTF model
  if (url) {
    const { scene } = useGLTF(url);
    return <primitive object={scene} />;
  }

  // Otherwise, show a default cube
  return (
    <mesh ref={meshRef} rotation={[0.5, 0.5, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="orange" />
    </mesh>
  );
}

// Loading component
function LoadingBox() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="gray" wireframe />
    </mesh>
  );
}

export default function ModelViewer() {
  const [modelUrl, setModelUrl] = useState<string>("");
  const [showGrid, setShowGrid] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setModelUrl(url);
    }
  };

  return (
    <div className="w-full h-screen flex flex-col bg-gray-900">
      {/* Control Panel */}
      <div className="bg-gray-800 p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-2xl font-bold text-white">3D Model Viewer</h1>

          <div className="flex items-center gap-4">
            {/* File Upload */}
            <label className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded cursor-pointer transition-colors">
              <span>Load Model (.glb/.gltf)</span>
              <input
                type="file"
                accept=".glb,.gltf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {/* Grid Toggle */}
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`px-4 py-2 rounded transition-colors ${
                showGrid
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-gray-600 hover:bg-gray-700 text-white"
              }`}
            >
              Grid: {showGrid ? "ON" : "OFF"}
            </button>

            {/* Auto Rotate Toggle */}
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className={`px-4 py-2 rounded transition-colors ${
                autoRotate
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-gray-600 hover:bg-gray-700 text-white"
              }`}
            >
              Rotate: {autoRotate ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </div>

      {/* 3D Viewer */}
      <div className="flex-1 relative">
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[5, 5, 5]} />

          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />

          {/* Environment for reflections */}
          <Environment preset="city" />

          {/* Grid */}
          {showGrid && (
            <Grid
              args={[10, 10]}
              cellSize={1}
              cellThickness={0.5}
              cellColor="#6e6e6e"
              sectionSize={5}
              sectionThickness={1}
              sectionColor="#9d4b4b"
              fadeDistance={30}
              fadeStrength={1}
              followCamera={false}
              infiniteGrid={true}
            />
          )}

          {/* Model */}
          <Suspense fallback={<LoadingBox />}>
            <Center>
              <Model url={modelUrl} />
            </Center>
          </Suspense>

          {/* Controls */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            autoRotate={autoRotate}
            autoRotateSpeed={2}
          />
        </Canvas>

        {/* Instructions */}
        <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white p-4 rounded-lg max-w-sm">
          <h3 className="font-semibold mb-2">Controls:</h3>
          <ul className="text-sm space-y-1">
            <li>• Left Click + Drag: Rotate view</li>
            <li>• Right Click + Drag: Pan view</li>
            <li>• Scroll: Zoom in/out</li>
            <li>• Upload .glb or .gltf files to view your models</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
