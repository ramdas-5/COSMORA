'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { GLTF } from 'three-stdlib';
import { MODEL_CONFIG, type ModelKey } from '@/utils/modelAssets';
import { getLoadedModel, loadModel } from '@/utils/modelLoader';

/** Load a model from the preload cache, or start loading it on demand. */
export function useGltfModel(key: ModelKey | null): GLTF | null {
  const url = key ? MODEL_CONFIG[key].url : null;
  const [gltf, setGltf] = useState<GLTF | null>(() => (url ? getLoadedModel(url) : null));

  useEffect(() => {
    if (!url) {
      setGltf(null);
      return undefined;
    }
    const cached = getLoadedModel(url);
    if (cached) {
      setGltf(cached);
      return undefined;
    }
    let cancelled = false;
    setGltf(null);
    loadModel(url)
      .then((result) => {
        if (!cancelled) setGltf(result);
      })
      .catch(() => {
        // Keep the procedural fallback when a model cannot be loaded.
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return gltf;
}

function materialName(material: THREE.Material | THREE.Material[]): string[] {
  if (Array.isArray(material)) return material.map((item) => item.name);
  return [material.name];
}

function isMesh(object: THREE.Object3D): object is THREE.Mesh {
  return (object as THREE.Mesh).isMesh === true;
}

/**
 * Clone a loaded model, fix its materials, and scale it so the planet body
 * (not its rings or moons) fits the requested radius. The result is centered
 * on the origin.
 */
export function prepareModel(gltf: GLTF, key: ModelKey, radius: number): THREE.Group {
  const config = MODEL_CONFIG[key];
  const root = gltf.scene.clone(true);

  root.traverse((object) => {
    if (!isMesh(object)) return;
    const mesh = object;
    const names = materialName(mesh.material);

    if (config.hideMaterial && names.includes(config.hideMaterial)) {
      mesh.visible = false;
      return;
    }

    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      if (config.emissive) {
        if (material.name === 'material_1') {
          // Outer reference shell: use a cheap additive glow instead of a transmission pass.
          const source = material as THREE.MeshStandardMaterial;
          mesh.material = new THREE.MeshBasicMaterial({
            map: source.map,
            color: '#ffd9a0',
            transparent: true,
            opacity: 0.32,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.FrontSide,
            toneMapped: false,
          });
          material.dispose();
          return;
        }
        if (material instanceof THREE.MeshStandardMaterial) {
          material.emissiveIntensity = 1.35;
          material.roughness = 1;
          material.metalness = 0;
          material.toneMapped = false;
          material.needsUpdate = true;
        }
      } else if (material instanceof THREE.MeshStandardMaterial && material.map) {
        // The Sun is the only light source, so the night side would go black.
        // A faint texture-based self-glow keeps the dark side readable.
        material.emissiveMap = material.map;
        material.emissive = new THREE.Color('#ffffff');
        material.emissiveIntensity = 0.3;
        material.roughness = Math.max(material.roughness, 0.8);
        material.needsUpdate = true;
      }
    });
  });

  // Measure the body so rings and moons do not shrink the planet.
  root.updateMatrixWorld(true);
  const bodyBox = new THREE.Box3();
  const fullBox = new THREE.Box3();
  root.traverse((object) => {
    if (!isMesh(object)) return;
    const mesh = object;
    if (!mesh.visible) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    fullBox.expandByObject(mesh);
    const matchesBody =
      !config.bodyMaterial || materialName(mesh.material).some((name) => name.startsWith(config.bodyMaterial ?? ''));
    if (matchesBody) bodyBox.expandByObject(mesh);
  });

  const box = bodyBox.isEmpty() ? fullBox : bodyBox;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
  const scale = (radius * 2) / maxDim;

  const fit = new THREE.Group();
  fit.name = `${key}-fit`;
  fit.scale.setScalar(scale);
  fit.position.copy(center).multiplyScalar(-scale);
  fit.add(root);
  return fit;
}

/** Renders a prepared planet model. Returns null until the file is loaded. */
export default function PlanetModel({ modelKey, radius }: { modelKey: ModelKey; radius: number }) {
  const gltf = useGltfModel(modelKey);
  const prepared = useMemo(
    () => (gltf ? prepareModel(gltf, modelKey, radius) : null),
    [gltf, modelKey, radius],
  );
  if (!prepared) return null;
  return <primitive object={prepared} />;
}
