"use client";

import React, { useRef, useMemo, useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import useSWR from "swr";
import { api } from "@/lib/api";
import { SkyMapItem } from "@/types";
import { useRouter } from "next/navigation";

// Utility to approximate star color from B-V color index
function getColorFromIndex(bv: number | null): THREE.Color {
  const color = new THREE.Color();
  if (bv === null) return color.setHex(0xffffff); // Default white
  
  if (bv < -0.1) return color.setHex(0x99ccff); // Blue
  if (bv < 0.2) return color.setHex(0xdceeff); // Light blue/white
  if (bv < 0.5) return color.setHex(0xffffff); // White
  if (bv < 0.8) return color.setHex(0xffffcc); // Yellow-white
  if (bv < 1.2) return color.setHex(0xffcc99); // Orange
  return color.setHex(0xff9966); // Red
}

export default function SkyMapCanvas() {
  const router = useRouter();
  const { data: stars, error, isLoading } = useSWR<SkyMapItem[]>(
    "skymap_data", 
    api.stars.getSkyMapData
  );

  if (isLoading) {
    return (
      <div className="w-full h-full flex justify-center items-center bg-[#020205]">
        <div className="w-12 h-12 border-4 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !stars) {
    return (
      <div className="w-full h-full flex justify-center items-center bg-[#020205] text-red-500">
        Error loading galaxy map.
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-[#020205] overflow-hidden">
      <Canvas camera={{ position: [0, 0, 150], fov: 60, near: 0.1, far: 1000 }}>
        <color attach="background" args={["#020205"]} />
        <ambientLight intensity={0.2} />
        
        {/* Background stars */}
        <Stars radius={200} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <GalaxyMesh stars={stars} router={router} />

        <OrbitControls 
          enablePan={false} 
          enableZoom={true} 
          minDistance={10} 
          maxDistance={250} 
          autoRotate 
          autoRotateSpeed={0.5}
        />

        <EffectComposer>
          <Bloom 
            luminanceThreshold={0.2} 
            mipmapBlur
            intensity={1.5} 
            radius={0.8}
          />
        </EffectComposer>
      </Canvas>
      <div className="absolute bottom-5 left-0 w-full flex justify-center pointer-events-none">
        <span className="text-[9px] uppercase tracking-[0.25em] text-white/40 bg-black/30 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/5">
          Drag to explore · Click to view star
        </span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Instanced Mesh for Stars
// ═══════════════════════════════════════════════════════════════════════════════
function GalaxyMesh({ stars, router }: { stars: SkyMapItem[], router: any }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Compute matrices and colors once
  const { positions, colors, scales } = useMemo(() => {
    const tempObj = new THREE.Object3D();
    
    const pos = new Float32Array(stars.length * 3);
    const col = new Float32Array(stars.length * 3);
    const scl = new Float32Array(stars.length);

    stars.forEach((star, i) => {
      // RA is in hours (0-24), so multiply by 15 to get degrees (0-360)
      // Dec is in degrees (-90 to +90)
      // Convert to spherical coords. 
      // Phi (azimuthal) = RA * 15
      // Theta (polar) = 90 - Dec (because three.js Y is up, theta is angle from Y axis)
      const phi = THREE.MathUtils.degToRad(star.ra * 15);
      const theta = THREE.MathUtils.degToRad(90 - star.dec);
      
      // Randomize radius so stars are scattered in a 3D volume (e.g., 50 to 300)
      const randomRadius = 50 + Math.random() * 250;
      
      tempObj.position.setFromSphericalCoords(randomRadius, theta, phi);
      tempObj.updateMatrix();
      
      pos[i*3] = tempObj.position.x;
      pos[i*3+1] = tempObj.position.y;
      pos[i*3+2] = tempObj.position.z;

      // Color and size
      let c;
      if (star.status === "SOLD") {
        c = new THREE.Color(0xffd700); // Gold for sold stars
        scl[i] = 2.0; // Make them bigger
      } else {
        c = getColorFromIndex(star.color_index);
        // Dim available stars slightly, and size based on magnitude (smaller magnitude = brighter/bigger)
        const mag = star.magnitude ?? 5;
        const size = Math.max(0.5, 2.0 - (mag / 5)); // rough scaling
        c.multiplyScalar(0.7); 
        scl[i] = size;
      }
      
      col[i*3] = c.r;
      col[i*3+1] = c.g;
      col[i*3+2] = c.b;
    });

    return { positions: pos, colors: col, scales: scl };
  }, [stars]);

  useEffect(() => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const tempObj = new THREE.Object3D();
    
    for (let i = 0; i < stars.length; i++) {
      tempObj.position.set(positions[i*3], positions[i*3+1], positions[i*3+2]);
      const scale = scales[i];
      // If hovered, make it bigger
      tempObj.scale.set(i === hoveredIdx ? scale * 1.5 : scale, i === hoveredIdx ? scale * 1.5 : scale, i === hoveredIdx ? scale * 1.5 : scale);
      tempObj.updateMatrix();
      mesh.setMatrixAt(i, tempObj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [stars, positions, scales, hoveredIdx]);

  useEffect(() => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const tempColor = new THREE.Color();
    for (let i = 0; i < stars.length; i++) {
      tempColor.setRGB(colors[i*3], colors[i*3+1], colors[i*3+2]);
      if (i === hoveredIdx) {
        tempColor.addScalar(0.5); // Brighten on hover
      }
      mesh.setColorAt(i, tempColor);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [colors, stars.length, hoveredIdx]);

  return (
    <group>
      <instancedMesh 
        ref={meshRef} 
        args={[undefined as any, undefined as any, stars.length]}
        onPointerMove={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) {
            setHoveredIdx(e.instanceId);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHoveredIdx(null);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) {
            const star = stars[e.instanceId];
            router.push(`/star/${star.id}`);
          }
        }}
      >
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Hover Tooltip */}
      {hoveredIdx !== null && (
        <Html 
          position={[positions[hoveredIdx*3], positions[hoveredIdx*3+1], positions[hoveredIdx*3+2]]} 
          center 
          distanceFactor={150}
          className="pointer-events-none z-50"
        >
          <div className="bg-black/80 backdrop-blur-md border border-white/10 p-3 rounded-lg flex flex-col min-w-[150px] shadow-2xl">
            {stars[hoveredIdx].status === "SOLD" ? (
              <>
                <span className="text-gold-400 font-bold text-lg mb-1">{stars[hoveredIdx].custom_name}</span>
                <span className="text-xs text-gray-400">HIP {stars[hoveredIdx].id}</span>
              </>
            ) : (
              <>
                <span className="text-white font-bold mb-1">HIP {stars[hoveredIdx].id}</span>
                <span className="text-xs text-green-400 font-bold border border-green-400/30 bg-green-400/10 px-2 py-0.5 rounded-full inline-block w-fit">
                  AVAILABLE
                </span>
              </>
            )}
            <div className="mt-2 pt-2 border-t border-white/10 flex justify-between text-[10px] text-gray-500 font-mono">
              <span>RA: {stars[hoveredIdx].ra.toFixed(2)}</span>
              <span>DEC: {stars[hoveredIdx].dec.toFixed(2)}</span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
