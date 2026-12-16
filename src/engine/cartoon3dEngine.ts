import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type {
  CameraPreset,
  CharacterAction,
  CharacterPreset,
  Language,
  PropType,
  SceneEnvironment,
  SceneItem,
} from "../types/studio";
import { drawSubtitleOverlay } from "./subtitleRenderer";

interface RiggedCharacter3D {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  mouthMesh: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  handMount: THREE.Group;
  headMount: THREE.Group;
  capeMesh?: THREE.Mesh;
  shirtMat: THREE.MeshStandardMaterial;
  preset: CharacterPreset;
  color: string;
}

// Pre-allocated math helpers (zero GC in loop)
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 1.35, 0);

function detectSoftwareGl(): boolean {
  const probeCanvas = document.createElement("canvas");
  const gl = probeCanvas.getContext("webgl2");
  if (!gl) return true;
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function buildProp3D(prop: PropType): THREE.Object3D | null {
  if (prop === "none") return null;
  const group = new THREE.Group();

  if (prop === "mic") {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.025, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 }),
    );
    handle.position.y = 0.14;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 }),
    );
    head.position.y = 0.3;
    group.add(handle, head);
  } else if (prop === "sword") {
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.72, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 }),
    );
    blade.position.y = 0.42;
    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.05, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.8 }),
    );
    guard.position.y = 0.08;
    group.add(blade, guard);
  } else if (prop === "balloon") {
    const string = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.85, 6),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 }),
    );
    string.position.y = 0.42;
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28, metalness: 0.1 }),
    );
    sphere.scale.set(1, 1.18, 1);
    sphere.position.y = 1.02;
    group.add(string, sphere);
  } else if (prop === "book") {
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.22, 0.07),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.65 }),
    );
    cover.position.set(0, 0.08, 0.08);
    group.add(cover);
  } else if (prop === "guitar") {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45 }),
    );
    body.rotation.x = Math.PI / 2;
    const neck = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.65, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 }),
    );
    neck.position.set(0.22, 0.28, 0);
    neck.rotation.z = -0.6;
    group.add(body, neck);
  } else if (prop === "crown") {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.25, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.88 }),
    );
    band.position.y = 0.08;
    group.add(band);
  } else if (prop === "glasses") {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 });
    const lLens = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 18), frameMat);
    lLens.position.set(-0.1, 0, 0);
    const rLens = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 8, 18), frameMat);
    rLens.position.set(0.1, 0, 0);
    group.add(lLens, rLens);
  } else if (prop === "umbrella") {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
    );
    rod.position.y = 0.45;
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 0.25, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }),
    );
    canopy.position.y = 0.92;
    group.add(rod, canopy);
  } else if (prop === "barbell") {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1.3, 8),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.3 }),
    );
    bar.rotation.z = Math.PI / 2;
    const wMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const wl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), wMat);
    wl.rotation.z = Math.PI / 2;
    wl.position.x = -0.58;
    const wr = wl.clone();
    wr.position.x = 0.58;
    group.add(bar, wl, wr);
  }
  return group;
}

function buildCartoonCharacter3D(
  preset: CharacterPreset,
  color: string,
  prop: PropType,
): RiggedCharacter3D {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfdd7aa, roughness: 0.58 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });

  // Legs (pivoted at hip y = 0.68)
  const makeLeg = (xOffset: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.68, 0);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.58, 12), pantsMat);
    legMesh.position.y = -0.29;
    legMesh.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.32), shoeMat);
    shoe.position.set(0, -0.61, 0.06);
    shoe.castShadow = true;
    legPivot.add(legMesh, shoe);
    return legPivot;
  };

  const leftLeg = makeLeg(-0.16);
  const rightLeg = makeLeg(0.16);
  bodyGroup.add(leftLeg, rightLeg);

  // Torso (wider for golu, royal tunic for raja)
  const torsoRadius = preset === "golu" ? 0.36 : 0.28;
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(torsoRadius, 0.46, 8, 16),
    shirtMat,
  );
  torso.position.y = 1.06;
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Belt accent
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(torsoRadius + 0.015, torsoRadius + 0.015, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.3 }),
  );
  belt.position.y = 0.86;
  bodyGroup.add(belt);

  // Optional Raja cape
  let capeMesh: THREE.Mesh | undefined;
  if (preset === "raja") {
    capeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.78, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 }),
    );
    capeMesh.position.set(0, 1.02, -0.28);
    capeMesh.rotation.x = 0.18;
    capeMesh.castShadow = true;
    bodyGroup.add(capeMesh);
  }

  // Arms (pivoted at shoulders y = 1.32)
  const makeArm = (xOffset: number) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(xOffset, 1.32, 0);
    const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.5, 10), shirtMat);
    armMesh.position.y = -0.24;
    armMesh.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 12), skinMat);
    hand.position.y = -0.52;
    hand.castShadow = true;
    armPivot.add(armMesh, hand);
    return armPivot;
  };

  const leftArm = makeArm(-(torsoRadius + 0.1));
  const rightArm = makeArm(torsoRadius + 0.1);
  const handMount = new THREE.Group();
  handMount.position.set(0, -0.52, 0.08);
  rightArm.add(handMount);
  bodyGroup.add(leftArm, rightArm);

  // Head Group (pivoted at neck y = 1.48)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 20), skinMat);
  head.position.y = 0.32;
  head.castShadow = true;
  headGroup.add(head);

  // Eyes
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), whiteMat);
  lEye.position.set(-0.12, 0.36, 0.31);
  const rEye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), whiteMat);
  rEye.position.set(0.12, 0.36, 0.31);
  const lPupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), darkMat);
  lPupil.position.set(-0.12, 0.36, 0.36);
  const rPupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), darkMat);
  rPupil.position.set(0.12, 0.36, 0.36);
  headGroup.add(lEye, rEye, lPupil, rPupil);

  // Animated Mouth
  const mouthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 }),
  );
  mouthMesh.position.set(0, 0.19, 0.32);
  mouthMesh.scale.set(1.2, 0.45, 0.5);
  headGroup.add(mouthMesh);

  // Character-specific hair / headgear
  if (preset === "raja") {
    const turban = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.11, 10, 18),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }),
    );
    turban.position.y = 0.56;
    turban.rotation.x = Math.PI / 2;
    headGroup.add(turban);
  } else if (preset === "pari") {
    const bunMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.55 });
    const lBun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), bunMat);
    lBun.position.set(-0.32, 0.58, 0);
    const rBun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), bunMat);
    rBun.position.set(0.32, 0.58, 0);
    headGroup.add(lBun, rBun);
  } else {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      darkMat,
    );
    hair.position.y = 0.35;
    headGroup.add(hair);
  }

  const headMount = new THREE.Group();
  headMount.position.set(0, 0.66, 0);
  headGroup.add(headMount);

  // Attach prop
  const propObj = buildProp3D(prop);
  if (propObj) {
    if (prop === "crown") {
      headMount.add(propObj);
    } else if (prop === "glasses") {
      propObj.position.set(0, 0.36, 0.36);
      headGroup.add(propObj);
    } else {
      handMount.add(propObj);
    }
  }

  return {
    root,
    bodyGroup,
    headGroup,
    mouthMesh,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    handMount,
    headMount,
    capeMesh,
    shirtMat,
    preset,
    color,
  };
}

function buildEnvironment3D(env: SceneEnvironment): {
  group: THREE.Group;
  skyColor: number;
  groundColor: number;
} {
  const group = new THREE.Group();
  let skyColor = 0x7dd3fc;
  let groundColor = 0x22c55e;

  if (env === "space") {
    skyColor = 0x090d1f;
    groundColor = 0x475569;
    // Glowing moon sphere in background
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.25, roughness: 0.7 }),
    );
    moon.position.set(4, 4.5, -10);
    group.add(moon);
    // Instanced stars
    const starGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stars = new THREE.InstancedMesh(starGeo, starMat, 45);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 45; i++) {
      dummy.position.set(((i * 37) % 24) - 12, ((i * 19) % 8) + 1.5, -8 - (i % 6));
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.computeBoundingSphere();
    group.add(stars);
  } else if (env === "comedy_stage" || env === "concert_stage") {
    const isConcert = env === "concert_stage";
    skyColor = isConcert ? 0x160f30 : 0x2c101b;
    groundColor = isConcert ? 0x1e1b4b : 0x78350f;
    // Stage backdrop arch / speakers
    const stageWall = new THREE.Mesh(
      new THREE.BoxGeometry(11, 5.2, 0.4),
      new THREE.MeshStandardMaterial({ color: isConcert ? 0x312e81 : 0x881337, roughness: 0.8 }),
    );
    stageWall.position.set(0, 2.6, -4.2);
    stageWall.receiveShadow = true;
    group.add(stageWall);
  } else if (env === "palace_fort") {
    skyColor = 0xf59e0b;
    groundColor = 0x78716c;
    const fortWall = new THREE.Mesh(
      new THREE.BoxGeometry(12, 3.8, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9 }),
    );
    fortWall.position.set(0, 1.9, -4.5);
    fortWall.receiveShadow = true;
    group.add(fortWall);
    for (let i = -5; i <= 5; i += 2) {
      const merlon = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.65, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.9 }),
      );
      merlon.position.set(i, 4.1, -4.5);
      group.add(merlon);
    }
  } else if (env === "school_room" || env === "bathroom_horror") {
    skyColor = env === "bathroom_horror" ? 0xa3a78e : 0xfef3c7;
    groundColor = env === "bathroom_horror" ? 0x8a8e76 : 0xd97706;
    const wallProp = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 2.2, 0.14),
      new THREE.MeshStandardMaterial({
        color: env === "bathroom_horror" ? 0x57534e : 0x14532d,
        roughness: 0.75,
      }),
    );
    wallProp.position.set(0, 2.4, -3.8);
    group.add(wallProp);
  } else if (env === "rainy_neon_street") {
    skyColor = 0x0b132b;
    groundColor = 0x1e293b;
    const neonSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.8, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xc026d3, emissiveIntensity: 0.8 }),
    );
    neonSign.position.set(-2.2, 3.0, -3.8);
    group.add(neonSign);
  } else if (env === "ice_age_cave") {
    skyColor = 0x7c2d12;
    groundColor = 0x9a3412;
    const fire = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.9, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf97316, emissiveIntensity: 0.9 }),
    );
    fire.position.set(0, 0.45, -1.2);
    group.add(fire);
  } else {
    // Outdoor trees (village, kids_park, forest)
    skyColor = env === "forest" ? 0x38bdf8 : 0x7dd3fc;
    groundColor = env === "forest" ? 0x166534 : 0x22c55e;
    const treePositions = env === "forest" ? [-4.2, -2.5, 2.8, 4.4] : [-3.8, 3.8];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });

    treePositions.forEach((tx, idx) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, -3.6 - (idx % 2) * 1.1);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.5, 10), trunkMat);
      trunk.position.y = 0.75;
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 14), leafMat);
      crown.position.y = 2.05;
      crown.castShadow = true;
      tree.add(trunk, crown);
      group.add(tree);
    });
  }

  // Extended horizon ground
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(45, 48),
    new THREE.MeshStandardMaterial({ color: groundColor, roughness: 0.88 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  return { group, skyColor, groundColor };
}

function animateCharacter3D(
  rig: RiggedCharacter3D,
  action: CharacterAction,
  isSpeaking: boolean,
  t: number,
) {
  // Reset base transforms
  rig.bodyGroup.position.set(0, 0, 0);
  rig.bodyGroup.rotation.set(0, 0, 0);
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0.18);
  rig.rightArm.rotation.set(0, 0, -0.18);
  rig.headGroup.rotation.set(0, 0, 0);

  if (action === "walk") {
    const c = Math.sin(t * 6);
    rig.bodyGroup.position.y = Math.abs(c) * 0.08;
    rig.leftLeg.rotation.x = c * 0.55;
    rig.rightLeg.rotation.x = -c * 0.55;
    rig.leftArm.rotation.x = -c * 0.45;
    rig.rightArm.rotation.x = c * 0.45;
  } else if (action === "run") {
    const c = Math.sin(t * 11);
    rig.bodyGroup.position.y = Math.abs(c) * 0.16;
    rig.bodyGroup.rotation.x = 0.2;
    rig.leftLeg.rotation.x = c * 0.85;
    rig.rightLeg.rotation.x = -c * 0.85;
    rig.leftArm.rotation.x = -c * 0.75;
    rig.rightArm.rotation.x = c * 0.75;
  } else if (action === "jump") {
    rig.bodyGroup.position.y = Math.abs(Math.sin(t * 4.5)) * 0.75;
    rig.leftArm.rotation.z = 2.4;
    rig.rightArm.rotation.z = -2.4;
  } else if (action === "dance") {
    const b = Math.sin(t * 7);
    rig.bodyGroup.position.y = Math.abs(Math.cos(t * 7)) * 0.22;
    rig.bodyGroup.position.x = b * 0.18;
    rig.bodyGroup.rotation.z = b * 0.14;
    rig.leftArm.rotation.z = 1.8 + b * 0.7;
    rig.rightArm.rotation.z = -1.8 + b * 0.7;
    rig.headGroup.rotation.z = -b * 0.15;
  } else if (action === "wave") {
    rig.rightArm.rotation.z = -2.5 + Math.sin(t * 8) * 0.45;
    rig.headGroup.rotation.z = Math.sin(t * 3) * 0.08;
  } else if (action === "laugh") {
    rig.bodyGroup.position.y = Math.abs(Math.sin(t * 12)) * 0.1;
    rig.bodyGroup.rotation.x = -0.22;
    rig.headGroup.rotation.x = -0.25 + Math.sin(t * 12) * 0.1;
  } else if (action === "hero") {
    rig.rightArm.rotation.x = -1.8;
    rig.leftArm.rotation.z = 0.45;
    rig.bodyGroup.rotation.y = 0.12;
  } else if (action === "fall_funny") {
    rig.bodyGroup.rotation.x = -1.35;
    rig.bodyGroup.position.y = 0.32;
    rig.leftArm.rotation.z = 2.2 + Math.sin(t * 8) * 0.3;
    rig.rightArm.rotation.z = -2.2 - Math.sin(t * 8) * 0.3;
  } else if (action === "think") {
    rig.rightArm.rotation.x = -1.4;
    rig.rightArm.rotation.z = 0.6;
    rig.headGroup.rotation.z = 0.18;
  } else if (action === "talk") {
    rig.rightArm.rotation.x = -0.9 + Math.sin(t * 7) * 0.35;
    rig.headGroup.rotation.y = Math.sin(t * 3) * 0.12;
  } else if (action === "shower" || action === "lift_weight") {
    rig.leftArm.rotation.z = 2.5 + Math.sin(t * 8) * 0.2;
    rig.rightArm.rotation.z = -2.5 - Math.sin(t * 8) * 0.2;
  } else if (action === "juggle") {
    rig.leftArm.rotation.x = -1.3 + Math.sin(t * 9) * 0.4;
    rig.rightArm.rotation.x = -1.3 - Math.sin(t * 9) * 0.4;
    rig.headGroup.rotation.z = Math.sin(t * 6) * 0.2;
  } else {
    rig.bodyGroup.position.y = Math.sin(t * 2.5) * 0.03;
  }

  // Mouth lip sync
  if (action === "laugh" || (isSpeaking && Math.sin(t * 18) > 0)) {
    rig.mouthMesh.scale.set(1.3, action === "laugh" ? 1.45 : 1.05, 0.6);
  } else {
    rig.mouthMesh.scale.set(1.1, 0.38, 0.5);
  }
}

export class Cartoon3DEngine {
  public readonly isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmremGenerator: THREE.PMREMGenerator;
  private envGroup: THREE.Group | null = null;
  private char1: RiggedCharacter3D | null = null;
  private char2: RiggedCharacter3D | null = null;
  private currentKey = "";
  private offscreenCanvas: HTMLCanvasElement;

  constructor(width: number, height: number) {
    this.isSoftwareGl = detectSoftwareGl();
    this.offscreenCanvas = document.createElement("canvas");
    this.offscreenCanvas.width = width;
    this.offscreenCanvas.height = height;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.offscreenCanvas,
      antialias: !this.isSoftwareGl,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(0, 1.9, 6.2);

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

    // Warm/cool 3-point studio rig
    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const hemi = new THREE.HemisphereLight(0xbfe8ff, 0x3f2e1d, 0.85);
    this.scene.add(hemi);

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.9);
    rim.position.set(-4, 4, -5);
    this.scene.add(rim);
  }

  public resize(width: number, height: number) {
    if (this.offscreenCanvas.width !== width || this.offscreenCanvas.height !== height) {
      this.offscreenCanvas.width = width;
      this.offscreenCanvas.height = height;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
    }
  }

  private syncSceneObjects(sceneData: SceneItem) {
    const key = [
      sceneData.environment,
      sceneData.char1Preset,
      sceneData.char1Color,
      sceneData.char1Prop,
      sceneData.char2Enabled,
      sceneData.char2Preset,
      sceneData.char2Color,
      sceneData.char2Prop,
    ].join("|");

    if (key === this.currentKey) return;
    this.currentKey = key;

    if (this.envGroup) this.scene.remove(this.envGroup);
    if (this.char1) this.scene.remove(this.char1.root);
    if (this.char2) this.scene.remove(this.char2.root);

    const builtEnv = buildEnvironment3D(sceneData.environment);
    this.envGroup = builtEnv.group;
    this.scene.background = new THREE.Color(builtEnv.skyColor);
    this.scene.fog = new THREE.FogExp2(builtEnv.skyColor, 0.035);
    this.scene.add(this.envGroup);

    this.char1 = buildCartoonCharacter3D(
      sceneData.char1Preset,
      sceneData.char1Color,
      sceneData.char1Prop,
    );
    this.char1.root.position.set(sceneData.char2Enabled ? -1.05 : 0, 0, 0.4);
    this.char1.root.rotation.y = sceneData.char2Enabled ? 0.35 : 0;
    this.scene.add(this.char1.root);

    if (sceneData.char2Enabled) {
      this.char2 = buildCartoonCharacter3D(
        sceneData.char2Preset,
        sceneData.char2Color,
        sceneData.char2Prop,
      );
      this.char2.root.position.set(1.05, 0, 0.4);
      this.char2.root.rotation.y = -0.35;
      this.scene.add(this.char2.root);
    } else {
      this.char2 = null;
    }
  }

  private updateCamera(preset: CameraPreset, isShorts: boolean, delta: number, progress: number) {
    const zBase = isShorts ? 7.6 : 5.6;

    if (preset === "closeup_left") {
      _camTargetPos.set(-1.1, 1.65, zBase * 0.56);
      _lookTarget.set(-0.95, 1.45, 0.4);
    } else if (preset === "closeup_right") {
      _camTargetPos.set(1.1, 1.65, zBase * 0.56);
      _lookTarget.set(0.95, 1.45, 0.4);
    } else if (preset === "low_hero") {
      _camTargetPos.set(0.6, 0.95, zBase * 0.85);
      _lookTarget.set(0, 1.6, 0.4);
    } else if (preset === "pan") {
      _camTargetPos.set(Math.sin(progress * Math.PI) * 1.4, 2.0, zBase * 0.95);
      _lookTarget.set(0, 1.3, 0.4);
    } else {
      _camTargetPos.set(0, 1.85, zBase);
      _lookTarget.set(0, 1.28, 0.4);
    }

    const dt = Math.min(0.1, Math.max(0.016, delta));
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camTargetPos.x, 4.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camTargetPos.y, 4.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camTargetPos.z, 4.5, dt);

    _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 4.5, dt);
    _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 4.5, dt);
    _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _lookTarget.z, 4.5, dt);
    this.camera.lookAt(_currentLook);
  }

  public renderToTargetCanvas(
    targetCtx: CanvasRenderingContext2D,
    width: number,
    height: number,
    sceneData: SceneItem,
    elapsedSceneSec: number,
    deltaSec: number,
    language: Language,
    isShorts: boolean,
  ) {
    this.resize(width, height);
    this.syncSceneObjects(sceneData);

    const progress = Math.min(1, elapsedSceneSec / Math.max(1, sceneData.durationSec));
    this.updateCamera(sceneData.camera, isShorts, deltaSec, progress);

    if (this.char1) {
      animateCharacter3D(
        this.char1,
        sceneData.char1Action,
        sceneData.speaker === "char1" || sceneData.speaker === "narrator",
        elapsedSceneSec,
      );
    }
    if (this.char2) {
      animateCharacter3D(
        this.char2,
        sceneData.char2Action,
        sceneData.speaker === "char2",
        elapsedSceneSec + 0.6,
      );
    }

    this.renderer.render(this.scene, this.camera);
    targetCtx.drawImage(this.offscreenCanvas, 0, 0, width, height);
    drawSubtitleOverlay(targetCtx, width, height, sceneData, progress, language, isShorts);
  }

  public dispose() {
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
    this.pmremGenerator.dispose();
    this.renderer.dispose();
  }
}
