'use client';

import * as THREE from 'three';
import {
  GLTFLoader,
  type GLTF,
  type GLTFParser,
  type GLTFLoaderPlugin,
} from 'three-stdlib';
import { MODEL_URLS } from '@/utils/modelAssets';

const SPEC_GLOSS_EXT = 'KHR_materials_pbrSpecularGlossiness';

interface SpecGlossTexture {
  index: number;
  texCoord?: number;
  extensions?: Record<string, unknown>;
}

interface SpecGlossDef {
  diffuseFactor?: [number, number, number, number];
  diffuseTexture?: SpecGlossTexture;
  specularFactor?: [number, number, number];
  glossinessFactor?: number;
  specularGlossinessTexture?: SpecGlossTexture;
}

interface MaterialDef {
  extensions?: Record<string, unknown>;
}

/**
 * Three.js removed the legacy KHR_materials_pbrSpecularGlossiness extension.
 * The Earth and Saturn files still use it, so this plugin maps the diffuse
 * texture and factors onto a standard PBR material.
 */
class SpecGlossPlugin implements GLTFLoaderPlugin {
  name = SPEC_GLOSS_EXT;
  private parser: GLTFParser;

  constructor(parser: GLTFParser) {
    this.parser = parser;
  }

  private getExtension(materialIndex: number): SpecGlossDef | null {
    const materials = this.parser.json.materials as MaterialDef[] | undefined;
    const def = materials?.[materialIndex];
    const ext = def?.extensions?.[SPEC_GLOSS_EXT];
    if (!ext) return null;
    return ext as SpecGlossDef;
  }

  getMaterialType(materialIndex: number): typeof THREE.MeshStandardMaterial | null {
    return this.getExtension(materialIndex) ? THREE.MeshStandardMaterial : null;
  }

  extendMaterialParams(
    materialIndex: number,
    materialParams: { [key: string]: unknown },
  ): Promise<void> {
    const ext = this.getExtension(materialIndex);
    if (!ext) return Promise.resolve();

    const diffuse = ext.diffuseFactor ?? [1, 1, 1, 1];
    materialParams.color = new THREE.Color().setRGB(
      diffuse[0],
      diffuse[1],
      diffuse[2],
      THREE.LinearSRGBColorSpace,
    );
    materialParams.opacity = diffuse[3];
    // Planets read best as rough diffuse surfaces; a glossy conversion looks dark.
    materialParams.roughness = 0.9;
    materialParams.metalness = 0;

    const pending: Array<Promise<unknown>> = [];
    if (ext.diffuseTexture) {
      const diffuseTexture = ext.diffuseTexture;
      pending.push(
        this.parser.assignTexture(materialParams, 'map', diffuseTexture).then(() => {
          const map = materialParams.map as THREE.Texture | undefined;
          if (map) map.colorSpace = THREE.SRGBColorSpace;
        }),
      );
    }
    return Promise.all(pending).then(() => undefined);
  }
}

function createLoader(): GLTFLoader {
  const loader = new GLTFLoader();
  loader.register((parser) => new SpecGlossPlugin(parser));
  return loader;
}

const promises = new Map<string, Promise<GLTF>>();
const loaded = new Map<string, GLTF>();

export function getLoadedModel(url: string): GLTF | null {
  return loaded.get(url) ?? null;
}

export function loadModel(url: string, onProgress?: (fraction: number) => void): Promise<GLTF> {
  const existing = promises.get(url);
  if (existing) return existing;

  const promise = new Promise<GLTF>((resolve, reject) => {
    const loader = createLoader();
    loader.load(
      url,
      (gltf) => {
        loaded.set(url, gltf);
        onProgress?.(1);
        resolve(gltf);
      },
      (event) => {
        if (event.lengthComputable && event.total > 0) {
          onProgress?.(Math.min(1, event.loaded / event.total));
        }
      },
      (error) => {
        reject(error instanceof Error ? error : new Error(`Could not load model: ${url}`));
      },
    );
  });

  promises.set(url, promise);
  promise.catch(() => {
    promises.delete(url);
  });
  return promise;
}

/** Load every model in sequence so the loading bar can follow the total progress. */
export async function preloadModels(onProgress?: (progress: number) => void): Promise<void> {
  let completed = 0;
  for (const url of MODEL_URLS) {
    onProgress?.(completed / MODEL_URLS.length);
    try {
      await loadModel(url, (fraction) => {
        onProgress?.((completed + fraction) / MODEL_URLS.length);
      });
    } catch (error) {
      // A failed model falls back to its procedural sphere.
      console.warn('COSMORA: model failed to load, using fallback:', url, error);
    }
    completed += 1;
    onProgress?.(completed / MODEL_URLS.length);
  }
}
