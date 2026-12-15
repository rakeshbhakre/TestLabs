import { Suspense, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, ContactShadows, Html, Center } from '@react-three/drei';
import * as THREE from 'three';
import usePIMStore from '/src/store/pimStore';
import { CircularProgress, Box, Typography } from '@mui/material';

function GLBModel({ url, onAnalysisComplete }) {
  const { scene } = useGLTF(url);
  const { health } = usePIMStore();
  const [analyzed, setAnalyzed] = useState(false);

  useEffect(() => {
    if (scene && !analyzed) {
      let totalSurfaceArea = 0;
      let totalVolume = 0;
      let componentCount = 0;
      const meshes = [];
      const materials = { concrete: 0, steel: 0, glass: 0, other: 0 };

      scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.geometry) {
          componentCount++;
          const geometry = child.geometry;

          // Compute bounding box for volume estimation
          geometry.computeBoundingBox();
          const box = geometry.boundingBox;

          if (box) {
            const size = new THREE.Vector3();
            box.getSize(size);
            const meshVolume = size.x * size.y * size.z;
            totalVolume += meshVolume;
          }

          // Compute surface area
          if (geometry.index) {
            const positions = geometry.attributes.position;
            let area = 0;
            const indices = geometry.index.array;

            for (let i = 0; i < indices.length; i += 3) {
              const a = new THREE.Vector3().fromBufferAttribute(positions, indices[i]);
              const b = new THREE.Vector3().fromBufferAttribute(positions, indices[i + 1]);
              const c = new THREE.Vector3().fromBufferAttribute(positions, indices[i + 2]);

              const ab = new THREE.Vector3().subVectors(b, a);
              const ac = new THREE.Vector3().subVectors(c, a);
              area += ab.cross(ac).length() / 2;
            }
            totalSurfaceArea += area;
          } else {
            // Non-indexed geometry
            const positions = geometry.attributes.position;
            let area = 0;

            for (let i = 0; i < positions.count; i += 3) {
              const a = new THREE.Vector3().fromBufferAttribute(positions, i);
              const b = new THREE.Vector3().fromBufferAttribute(positions, i + 1);
              const c = new THREE.Vector3().fromBufferAttribute(positions, i + 2);

              const ab = new THREE.Vector3().subVectors(b, a);
              const ac = new THREE.Vector3().subVectors(c, a);
              area += ab.cross(ac).length() / 2;
            }
            totalSurfaceArea += area;
          }

          // Estimate material type based on color/name
          const name = child.name.toLowerCase();
          if (name.includes('steel') || name.includes('metal')) {
            materials.steel++;
          } else if (name.includes('glass') || name.includes('window')) {
            materials.glass++;
          } else if (name.includes('concrete') || name.includes('wall')) {
            materials.concrete++;
          } else {
            materials.other++;
          }

          // Create mesh data
          meshes.push({
            id: child.uuid,
            name: child.name || `Component ${componentCount}`,
            vertices: geometry.attributes.position.count,
            faces: geometry.index ? geometry.index.count / 3 : geometry.attributes.position.count / 3,
            surfaceArea: totalSurfaceArea,
            volume: totalVolume,
            healthContribution: Math.random() * 20 + 80,
            riskLevel: 'safe',
          });
        }
      });

      // Calculate overall bounding box
      const boundingBox = new THREE.Box3().setFromObject(scene);
      const size = new THREE.Vector3();
      boundingBox.getSize(size);

      // Normalize material distribution
      const totalMaterials = materials.concrete + materials.steel + materials.glass + materials.other || 1;
      const materialDistribution = {
        concrete: Math.round((materials.concrete / totalMaterials) * 100),
        steel: Math.round((materials.steel / totalMaterials) * 100),
        glass: Math.round((materials.glass / totalMaterials) * 100),
        other: Math.round((materials.other / totalMaterials) * 100),
      };

      // Calculate complexity score
      const complexityScore = Math.min(
        Math.round((componentCount * 2) + (totalSurfaceArea / 100) + (totalVolume / 1000)),
        100
      );

      const analysis = {
        totalSurfaceArea: Math.round(totalSurfaceArea * 100) / 100,
        totalVolume: Math.round(totalVolume * 100) / 100,
        componentCount,
        materialDistribution,
        structuralComplexityScore: complexityScore,
        boundingBox: {
          width: Math.round(size.x * 100) / 100,
          height: Math.round(size.y * 100) / 100,
          depth: Math.round(size.z * 100) / 100,
        },
      };

      onAnalysisComplete(analysis, meshes);
      setAnalyzed(true);
    }
  }, [scene, analyzed, onAnalysisComplete]);

  // Color meshes based on health
  useEffect(() => {
    if (scene) {
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const material = child.material;
          if (material && material.color) {
            // Adjust color based on health score
            const hue = health.healthScore > 70 ? 0.58 : health.healthScore > 40 ? 0.12 : 0;
            const saturation = 0.4 - (health.healthScore / 250);
            material.color.setHSL(hue, saturation, 0.6);
            material.needsUpdate = true;
          }
        }
      });
    }
  }, [scene, health.healthScore]);

  return (
    <group>
      <Center>
        <primitive object={scene} scale={1} />
      </Center>
    </group>
  );
}

function LoadingFallback() {
  return (
    <Html center>
      <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
        <CircularProgress />
        <Typography variant="body2">Loading Model...</Typography>
      </Box>
    </Html>
  );
}

function CameraController() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return null;
}

export function GLBViewer({ url, onAnalysisComplete }) {
  if (!url) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        height={400}
        sx={{ bgcolor: 'grey.100', borderRadius: 2 }}
      >
        <Box sx={{ width: 96, height: 96, borderRadius: 6, bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <Typography variant="h4" color="white">🏗️</Typography>
        </Box>
        <Typography variant="h6">No Model Loaded</Typography>
        <Typography variant="body2" color="text.secondary">
          Upload a GLB file to begin analysis
        </Typography>
      </Box>
    );
  }

  return (
    <Box height={400} position="relative">
      <Canvas
        shadows
        camera={{ position: [5, 5, 5], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <CameraController />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <directionalLight position={[-10, -10, -5]} intensity={0.3} />

        <Suspense fallback={<LoadingFallback />}>
          <GLBModel url={url} onAnalysisComplete={onAnalysisComplete} />
          <Environment preset="city" />
        </Suspense>

        <ContactShadows
          position={[0, -1.5, 0]}
          opacity={0.4}
          scale={10}
          blur={2}
          far={4}
        />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={20}
          autoRotate={false}
        />
      </Canvas>

      {/* Viewer Controls Overlay */}
      <Box position="absolute" bottom={2} left={2} sx={{ bgcolor: 'rgba(0,0,0,0.7)', color: 'white', px: 2, py: 1, borderRadius: 1, fontSize: '0.75rem' }}>
        🖱️ Orbit • ⚲ Zoom • ⇧ Pan
      </Box>
    </Box>
  );
}