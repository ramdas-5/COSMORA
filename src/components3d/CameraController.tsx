'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { planetRefs, useUniverseStore } from '@/store/universeStore';
import { getBody } from '@/data/planets';
import { CELESTIAL_OBJECTS } from '@/data/celestialObjects';

const LANDING_POSITION = new THREE.Vector3(0, 24, 50);
const OVERVIEW_POSITION = new THREE.Vector3(0, 26, 52);

const tmpWorld = new THREE.Vector3();
const tmpDelta = new THREE.Vector3();
const tmpOffset = new THREE.Vector3();

export default function CameraController() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);

  const activeSection = useUniverseStore((s) => s.activeSection);
  const selectedPlanetId = useUniverseStore((s) => s.selectedPlanetId);
  const selectedCelestialId = useUniverseStore((s) => s.selectedCelestialId);
  const resetTrigger = useUniverseStore((s) => s.cameraResetTrigger);

  const orbiting = useRef(false);
  const followId = useRef<string | null>(null);
  const prevWorld = useRef(new THREE.Vector3());
  const tweenProxy = useRef({ k: 0 });

  const killTweens = useCallback(() => {
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(tweenProxy.current);
    const controls = controlsRef.current;
    if (controls) gsap.killTweensOf(controls.target);
  }, [camera]);

  const getLiveWorld = useCallback((id: string, out: THREE.Vector3): boolean => {
    const group = planetRefs.get(id);
    if (!group) return false;
    group.updateWorldMatrix(true, false);
    group.getWorldPosition(out);
    return true;
  }, []);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    killTweens();
    tweenProxy.current.k = 0;

    const finish = () => {
      orbiting.current = false;
      const c = controlsRef.current;
      if (c) c.enabled = true;
    };

    // ---- Galaxy Explorer ------------------------------------------------
    if (activeSection === 'galaxy-explorer') {
      followId.current = null;
      const obj =
        CELESTIAL_OBJECTS.find((o) => o.id === selectedCelestialId) ?? CELESTIAL_OBJECTS[0];
      const [x, y, z] = obj.cameraPosition;
      controls.autoRotate = false;
      controls.enablePan = false;
      controls.minDistance = 2.5;
      controls.maxDistance = 34;
      controls.enabled = false;
      orbiting.current = true;
      gsap.to(camera.position, {
        x,
        y,
        z,
        duration: 1.5,
        ease: 'power3.inOut',
        onUpdate: () => controls.update(),
        onComplete: finish,
      });
      gsap.to(controls.target, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.5,
        ease: 'power3.inOut',
        onUpdate: () => controls.update(),
      });
      return;
    }

    // ---- Planet follow / close-up --------------------------------------
    const isFollow =
      Boolean(selectedPlanetId) &&
      (activeSection === 'solar-system' || activeSection === 'explore-planet');

    if (isFollow && selectedPlanetId) {
      if (!getLiveWorld(selectedPlanetId, tmpWorld)) return;
      const body = getBody(selectedPlanetId);
      const radius = body?.radius ?? 0.6;
      const close = activeSection === 'explore-planet';
      const dist = close ? radius * 3.3 + 0.85 : radius * 6.0 + 3.4;
      const dir = tmpOffset.copy(tmpWorld);
      dir.y = 0;
      if (dir.lengthSq() < 0.0001) dir.set(1, 0, 0);
      dir.normalize();
      // In close-up, view from the Sun-facing side so the planet is lit.
      const offset = dir
        .multiplyScalar(dist * (close ? -0.72 : 0.8))
        .add(new THREE.Vector3(0, dist * (close ? 0.4 : 0.5), 0));
      const endCam = tmpWorld.clone().add(offset);
      const startCam = camera.position.clone();
      const startWorld = tmpWorld.clone();

      followId.current = selectedPlanetId;
      prevWorld.current.copy(startWorld);
      controls.autoRotate = false;
      controls.enablePan = false;
      controls.minDistance = radius * 1.8;
      controls.maxDistance = close ? radius * 16 + 2 : radius * 26 + 4;
      controls.enabled = false;
      orbiting.current = true;

      const proxy = tweenProxy.current;
      gsap.to(proxy, {
        k: 1,
        duration: close ? 1.7 : 1.5,
        ease: 'power3.inOut',
        onUpdate: () => {
          const c = controlsRef.current;
          if (!c) return;
          if (getLiveWorld(selectedPlanetId, tmpWorld)) {
            tmpDelta.copy(tmpWorld).sub(startWorld);
            camera.position.lerpVectors(startCam, endCam, proxy.k).add(tmpDelta);
            c.target.copy(tmpWorld);
          }
          c.update();
        },
        onComplete: finish,
      });
      return;
    }

    // ---- Landing / overview --------------------------------------------
    followId.current = null;
    controls.autoRotate = activeSection === 'landing';
    controls.autoRotateSpeed = 0.3;
    controls.enablePan = true;
    controls.minDistance = 9;
    controls.maxDistance = 110;
    const pos = activeSection === 'landing' ? LANDING_POSITION : OVERVIEW_POSITION;
    controls.enabled = false;
    orbiting.current = true;
    gsap.to(camera.position, {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      duration: 1.7,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
      onComplete: finish,
    });
    gsap.to(controls.target, {
      x: 0,
      y: 0,
      z: 0,
      duration: 1.7,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });
  }, [
    activeSection,
    selectedPlanetId,
    selectedCelestialId,
    resetTrigger,
    camera,
    killTweens,
    getLiveWorld,
  ]);

  useEffect(() => {
    return () => {
      killTweens();
    };
  }, [killTweens]);

  // Follow the selected body's orbital motion without React re-renders.
  useFrame(() => {
    const fill = fillLightRef.current;
    if (fill) fill.position.copy(camera.position);
    const controls = controlsRef.current;
    if (!controls) return;
    const id = followId.current;
    if (!id) return;
    if (!getLiveWorld(id, tmpWorld)) return;
    if (!orbiting.current) {
      tmpDelta.copy(tmpWorld).sub(prevWorld.current);
      camera.position.add(tmpDelta);
    }
    controls.target.copy(tmpWorld);
    prevWorld.current.copy(tmpWorld);
  });

  return (
    <>
      {/* Soft camera fill so the night side of a planet stays visible. */}
      <pointLight ref={fillLightRef} color="#dbeafe" intensity={0.9} distance={0} decay={0} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.65}
        zoomSpeed={0.85}
        panSpeed={0.6}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI - 0.12}
      />
    </>
  );
}
