import * as THREE from 'three';
import { getSleighItem } from '../data/customization';
import type { AvatarConfig, MissionCity, SleighConfig } from '../types/game';

export interface SleighRig {
  group: THREE.Group;
  reindeerGroups: THREE.Group[];
  reindeerLegs: THREE.Object3D[];
  wingAccentGroup: THREE.Group;
  trailOrigin: THREE.Vector3;
  lanternLight: THREE.PointLight;
  headlight: THREE.SpotLight;
  dispose: () => void;
}

/**
 * Composite 12+ part flying sleigh with Santa Claus, customized Student Avatar copilot,
 * clearcoated beveled wooden hull, curved brushed metallic runners, headlamp beam, gift sack,
 * upgrade attachments, and twin reindeer.
 */
export function createSleighRig(
  sleighConfig: SleighConfig,
  avatarConfig: AvatarConfig,
  woodTexture: THREE.Texture,
  woodNormalTexture?: THREE.Texture,
): SleighRig {
  const group = new THREE.Group();
  const hullItem = getSleighItem(sleighConfig.hullId);
  const runnerItem = getSleighItem(sleighConfig.runnerId);
  const wingItem = getSleighItem(sleighConfig.wingId);

  const hullMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hullItem.primaryColor),
    map: woodTexture,
    normalMap: woodNormalTexture ?? null,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughness: hullItem.roughness ?? 0.3,
    metalness: hullItem.metalness ?? 0.22,
    clearcoat: 0.82,
    clearcoatRoughness: 0.16,
  });

  const trimMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hullItem.secondaryColor ?? '#F59E0B'),
    roughness: 0.18,
    metalness: 0.92,
    clearcoat: 0.4,
    clearcoatRoughness: 0.12,
  });

  const runnerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(runnerItem.primaryColor),
    roughness: runnerItem.roughness ?? 0.14,
    metalness: runnerItem.metalness ?? 0.94,
    clearcoat: 0.45,
    anisotropy: 0.65,
  });

  const cushionMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.85,
    metalness: 0.05,
  });

  // 1. Curved beveled sleigh side panels (ExtrudeGeometry)
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-1.55, 0.35);
  sideShape.quadraticCurveTo(-1.85, 1.15, -1.25, 1.38);
  sideShape.lineTo(-0.35, 1.18);
  sideShape.quadraticCurveTo(0.25, 0.85, 0.85, 1.05);
  sideShape.quadraticCurveTo(1.55, 1.25, 1.85, 0.72);
  sideShape.quadraticCurveTo(1.7, 0.28, 1.2, 0.28);
  sideShape.lineTo(-1.25, 0.28);
  sideShape.closePath();

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  // Rotate so X is left-right and -Z is forward
  sideGeo.rotateY(Math.PI / 2);

  const leftSide = new THREE.Mesh(sideGeo, hullMat);
  leftSide.position.set(-0.92, 0.15, 0);
  leftSide.castShadow = true;
  group.add(leftSide);

  const rightSide = new THREE.Mesh(sideGeo, hullMat);
  rightSide.position.set(0.8, 0.15, 0);
  rightSide.castShadow = true;
  group.add(rightSide);

  // 2. Sleigh floor deck, curved front dashboard & rear backrest
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 2.85), hullMat);
  floorDeck.position.set(0, 0.48, 0.1);
  floorDeck.castShadow = true;
  group.add(floorDeck);

  const frontDash = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.75, 0.18), hullMat);
  frontDash.position.set(0, 0.84, -1.45);
  frontDash.rotation.x = 0.28;
  group.add(frontDash);

  const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.22), trimMat);
  dashTrim.position.set(0, 1.18, -1.55);
  group.add(dashTrim);

  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.88, 0.16), hullMat);
  backRest.position.set(0, 0.96, 1.28);
  backRest.rotation.x = -0.18;
  group.add(backRest);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 0.85), cushionMat);
  seatCushion.position.set(0, 0.66, -0.05);
  group.add(seatCushion);

  // 3. Curved metallic runners (TubeGeometry) + vertical support struts
  const runnerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.06, 1.85),
    new THREE.Vector3(0, 0.06, 0.5),
    new THREE.Vector3(0, 0.06, -1.1),
    new THREE.Vector3(0, 0.25, -1.9),
    new THREE.Vector3(0, 0.72, -2.25),
    new THREE.Vector3(0, 0.92, -1.98),
  ]);
  const runnerGeo = new THREE.TubeGeometry(runnerCurve, 28, 0.065, 8, false);
  [-0.9, 0.9].forEach((xPos) => {
    const runner = new THREE.Mesh(runnerGeo, runnerMat);
    runner.position.x = xPos;
    runner.castShadow = true;
    group.add(runner);

    [-0.9, 0.15, 1.1].forEach((zStrut) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8), runnerMat);
      strut.position.set(xPos, 0.28, zStrut);
      group.add(strut);
    });
  });

  // 4. Front Brass Lantern
  const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.34, 8), trimMat);
  lanternPost.position.set(0, 1.32, -1.62);
  group.add(lanternPost);

  const lanternGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfff3b0,
      emissive: 0xffb703,
      emissiveIntensity: 2.5,
      roughness: 0.12,
    }),
  );
  lanternGlow.position.set(0, 1.52, -1.62);
  group.add(lanternGlow);

  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.16, 0.26, 12),
    new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.36,
    }),
  );
  lanternGlass.position.set(0, 1.52, -1.62);
  group.add(lanternGlass);

  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.15, 10), trimMat);
  lanternCap.position.set(0, 1.7, -1.62);
  group.add(lanternCap);

  const lanternLight = new THREE.PointLight(0xffcf6b, 2.4, 18, 1.6);
  lanternLight.position.set(0, 1.6, -2.1);
  group.add(lanternLight);

  // Forward SpotLight headlamp beam illuminating BR-163 and rooftops ahead
  const headlight = new THREE.SpotLight(0xffe9a8, 5.2, 68, Math.PI / 5, 0.58, 1.4);
  headlight.position.set(0, 1.52, -1.78);
  headlight.target.position.set(0, -4.5, -24);
  group.add(headlight);
  group.add(headlight.target);

  // 5. Overflowing Gift Sack (LatheGeometry) & Wrapped Presents in rear bay
  const sackPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.55, 0.08),
    new THREE.Vector2(0.68, 0.42),
    new THREE.Vector2(0.54, 0.84),
    new THREE.Vector2(0.28, 1.06),
    new THREE.Vector2(0.42, 1.24),
  ];
  const sackGeo = new THREE.LatheGeometry(sackPoints, 16);
  const sackMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.88, metalness: 0.04 });
  const sack = new THREE.Mesh(sackGeo, sackMat);
  sack.position.set(0.25, 0.56, 0.78);
  sack.castShadow = true;
  group.add(sack);

  const giftColors = [0xdc2626, 0x059669, 0x2563eb];
  giftColors.forEach((hex, idx) => {
    const gift = createGiftParcel(hex, 0xfbbf24, 0.42);
    gift.position.set(-0.42 + idx * 0.22, 0.76 + (idx === 1 ? 0.35 : 0), 0.72 + (idx === 2 ? 0.25 : 0));
    gift.rotation.y = idx * 0.5;
    group.add(gift);
  });

  // 6. Papai Noel (driver on left seat)
  const santa = createSantaFigure();
  santa.position.set(-0.36, 0.74, -0.08);
  group.add(santa);

  // 7. Student Customized Avatar Copilot (on right seat)
  const copilot = createAvatarPassenger(avatarConfig);
  copilot.position.set(0.38, 0.74, -0.04);
  group.add(copilot);

  // 8. Customizable Wing / Accessory Group
  const wingAccentGroup = new THREE.Group();
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(wingItem.primaryColor),
    metalness: 0.75,
    roughness: 0.2,
    emissive: new THREE.Color(wingItem.primaryColor),
    emissiveIntensity: sleighConfig.wingId === 'wing_turbo' ? 0.55 : 0.15,
  });

  if (sleighConfig.wingId === 'wing_golden') {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.8, 0.45, 1.55, 0.85);
    wingShape.quadraticCurveTo(1.2, 0.2, 0.9, -0.15);
    wingShape.lineTo(0, -0.2);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    const leftWing = new THREE.Mesh(wingGeo, accentMat);
    leftWing.position.set(-0.98, 0.95, 0.2);
    leftWing.rotation.y = Math.PI - 0.35;
    wingAccentGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, accentMat);
    rightWing.position.set(0.98, 0.95, 0.2);
    rightWing.rotation.y = 0.35;
    wingAccentGroup.add(rightWing);
  } else if (sleighConfig.wingId === 'wing_turbo') {
    [-1.12, 1.12].forEach((xSide) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.1, 14), trimMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(xSide, 0.76, 0.45);
      wingAccentGroup.add(pod);

      const core = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.55, 12),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 2.0,
          roughness: 0.1,
        }),
      );
      core.rotation.x = Math.PI / 2;
      core.position.set(xSide, 0.76, 1.2);
      wingAccentGroup.add(core);
    });
  } else if (sleighConfig.wingId === 'wing_garland') {
    const wreathMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    [-0.98, 0.98].forEach((xSide) => {
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 8, 16), wreathMat);
      wreath.rotation.y = Math.PI / 2;
      wreath.position.set(xSide, 0.88, -0.35);
      wingAccentGroup.add(wreath);

      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 10), trimMat);
      bell.position.set(xSide, 0.74, -0.35);
      wingAccentGroup.add(bell);
    });
  }
  group.add(wingAccentGroup);

  // 9. Twin Flying Reindeer harnessed in front
  const reindeerGroups: THREE.Group[] = [];
  const reindeerLegs: THREE.Object3D[] = [];
  [-0.65, 0.65].forEach((xOffset, idx) => {
    const { deerGroup, legs } = createReindeer(idx === 0);
    deerGroup.position.set(xOffset, 0.45, -4.1);
    group.add(deerGroup);
    reindeerGroups.push(deerGroup);
    reindeerLegs.push(...legs);

    // Golden rein line connecting sleigh dash to reindeer collar
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xOffset * 0.55, 1.15, -1.5),
      new THREE.Vector3(xOffset * 0.85, 0.88, -2.65),
      new THREE.Vector3(xOffset, 1.02, -3.55),
    ]);
    const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 12, 0.024, 6, false), trimMat);
    group.add(rein);
  });

  const dispose = () => {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry.dispose();
        if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
        else m.material.dispose();
      }
    });
  };

  return {
    group,
    reindeerGroups,
    reindeerLegs,
    wingAccentGroup,
    trailOrigin: new THREE.Vector3(0, 0.32, 1.75),
    lanternLight,
    headlight,
    dispose,
  };
}

function createSantaFigure(): THREE.Group {
  const santa = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.78 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.65 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.64, 12), coatMat);
  torso.position.y = 0.32;
  santa.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.31, 0.1, 12), beltMat);
  belt.position.y = 0.24;
  santa.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), buckleMat);
  buckle.position.set(0, 0.24, -0.29);
  santa.add(buckle);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), skinMat);
  head.position.y = 0.8;
  santa.add(head);

  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.36, 12), furMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.65, -0.15);
  santa.add(beard);

  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 8, 16), furMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.y = 0.96;
  santa.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 12), coatMat);
  hatCone.position.set(0, 1.16, 0.04);
  hatCone.rotation.x = 0.28;
  santa.add(hatCone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), furMat);
  pom.position.set(0, 1.34, 0.14);
  santa.add(pom);

  return santa;
}

export function createAvatarPassenger(avatar: AvatarConfig): THREE.Group {
  const fig = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(avatar.skinTone), roughness: 0.65 });
  const outfitMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(avatar.outfitColor), roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(avatar.hairColor), roughness: 0.85 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.56, 12), outfitMat);
  torso.position.y = 0.28;
  fig.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), skinMat);
  head.position.y = 0.72;
  fig.add(head);

  // Hair cap
  const hairRadius = avatar.hairStyle === 'cacheado' ? 0.22 : 0.2;
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(hairRadius, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
    hairMat,
  );
  hair.position.set(0, 0.74, 0.03);
  fig.add(hair);

  if (avatar.hairStyle === 'longo' || avatar.hairStyle === 'trancas') {
    [-0.14, 0.14].forEach((xSide) => {
      const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.34, 8), hairMat);
      braid.position.set(xSide, 0.58, 0.08);
      fig.add(braid);
    });
  }

  // Hat styles
  if (avatar.hatStyle === 'gorro_noel') {
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 14), whiteMat);
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.87;
    fig.add(brim);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.34, 10), outfitMat);
    cone.position.set(0, 1.04, 0.04);
    cone.rotation.x = 0.22;
    fig.add(cone);
  } else if (avatar.hatStyle === 'chapeu_cerrado') {
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.85 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.04, 14), strawMat);
    brim.position.y = 0.88;
    fig.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.18, 12), strawMat);
    crown.position.y = 0.98;
    fig.add(crown);
  } else if (avatar.hatStyle === 'tiara_rena') {
    const antlerMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    [-0.12, 0.12].forEach((xSide) => {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.26, 6), antlerMat);
      antler.position.set(xSide, 0.98, 0);
      antler.rotation.z = xSide > 0 ? -0.35 : 0.35;
      fig.add(antler);
    });
  } else {
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.1, 14), outfitMat);
    beret.position.set(0.03, 0.91, 0);
    beret.rotation.z = -0.15;
    fig.add(beret);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), goldMat);
    star.position.set(0, 0.94, -0.18);
    fig.add(star);
  }

  // Accessories
  if (avatar.accessory === 'cachecol') {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.055, 8, 14),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.8 }),
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 0.55;
    fig.add(scarf);
  } else if (avatar.accessory === 'oculos') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.2 });
    [-0.07, 0.07].forEach((xPos) => {
      const lens = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), frameMat);
      lens.position.set(xPos, 0.74, -0.18);
      fig.add(lens);
    });
  } else if (avatar.accessory === 'estrela_dourada') {
    const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldMat);
    pin.position.set(0.08, 0.42, -0.2);
    fig.add(pin);
  }

  return fig;
}

function createReindeer(isLead: boolean): { deerGroup: THREE.Group; legs: THREE.Object3D[] } {
  const deerGroup = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.82 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.68 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const bellMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.18 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.72, 6, 12), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.52;
  body.castShadow = true;
  deerGroup.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.46, 10), coatMat);
  neck.position.set(0, 0.8, -0.42);
  neck.rotation.x = 0.42;
  deerGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), coatMat);
  head.scale.set(0.9, 0.85, 1.35);
  head.position.set(0, 1.02, -0.62);
  deerGroup.add(head);

  const noseMat = isLead
    ? new THREE.MeshStandardMaterial({
        color: 0xff2a2a,
        emissive: 0xff1e1e,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      })
    : new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5 });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), noseMat);
  nose.position.set(0, 1.0, -0.85);
  deerGroup.add(nose);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 12), collarMat);
  collar.position.set(0, 0.68, -0.34);
  collar.rotation.x = 1.1;
  deerGroup.add(collar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), bellMat);
  bell.position.set(0, 0.56, -0.44);
  deerGroup.add(bell);

  // Antlers
  [-0.1, 0.1].forEach((xSide) => {
    const mainBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.42, 6), antlerMat);
    mainBranch.position.set(xSide, 1.24, -0.58);
    mainBranch.rotation.z = xSide > 0 ? -0.32 : 0.32;
    deerGroup.add(mainBranch);

    const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.2, 6), antlerMat);
    tine.position.set(xSide * 1.5, 1.32, -0.64);
    tine.rotation.x = -0.5;
    deerGroup.add(tine);
  });

  // 4 Animated legs
  const legs: THREE.Object3D[] = [];
  const legOffsets: Array<[number, number]> = [
    [-0.13, -0.32],
    [0.13, -0.32],
    [-0.13, 0.32],
    [0.13, 0.32],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.45, lz);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.5, 8), coatMat);
    legMesh.position.y = -0.24;
    pivot.add(legMesh);
    deerGroup.add(pivot);
    legs.push(pivot);
  });

  return { deerGroup, legs };
}

export function createGiftParcel(boxHex: number, ribbonHex: number, size = 0.8): THREE.Group {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: boxHex, roughness: 0.42, metalness: 0.12 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: ribbonHex, roughness: 0.25, metalness: 0.65 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), boxMat);
  group.add(box);

  const band1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.04, size * 1.04, size * 0.2), ribbonMat);
  group.add(band1);

  const band2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.2, size * 1.04, size * 1.04), ribbonMat);
  group.add(band2);

  const bow = new THREE.Mesh(new THREE.TorusGeometry(size * 0.18, size * 0.055, 6, 12), ribbonMat);
  bow.position.y = size * 0.54;
  group.add(bow);

  return group;
}

export interface HouseEntity {
  id: string;
  label: string;
  group: THREE.Group;
  beaconBeam: THREE.Mesh;
  beaconRing: THREE.Mesh;
  isChallengeHouse: boolean;
  delivered: boolean;
  position: THREE.Vector3;
}

/**
 * Composite Brazilian / Mato Grosso Christmas house pivoted at bottom-center (y = 0)
 * with colonial terracotta roof, porch columns, glowing windows, chimney, and target beacon.
 */
export function createMatoGrossoHouse(
  id: string,
  label: string,
  isChallengeHouse: boolean,
  shadowTexture: THREE.Texture,
): HouseEntity {
  const group = new THREE.Group();

  const wallPalette = [0xfef3c7, 0xffe4e6, 0xe0f2fe, 0xfde68a, 0xecfdf5];
  const wallHex = wallPalette[Math.floor(Math.random() * wallPalette.length)];
  const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.84, metalness: 0.02 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.8 });
  const glowWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // Soft radial contact shadow flush on ground
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(10.5, 9.5),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.55 }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.04;
  group.add(shadowPlane);

  // Foundation plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.45, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }),
  );
  plinth.position.y = 0.225;
  group.add(plinth);

  // Main house body
  const walls = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.6, 5.4), wallMat);
  walls.position.y = 2.25;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  // Pitched colonial terracotta roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 2.5, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.25;
  roof.castShadow = true;
  group.add(roof);

  // Brick chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 2.1, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 }),
  );
  chimney.position.set(1.6, 5.4, -0.8);
  group.add(chimney);

  // Front porch overhang & columns
  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.22, 1.8), roofMat);
  porchRoof.position.set(0, 3.3, 3.2);
  porchRoof.rotation.x = 0.16;
  group.add(porchRoof);

  [-2.6, 0, 2.6].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.85, 8), woodMat);
    col.position.set(px, 1.85, 3.75);
    group.add(col);
  });

  // Glowing windows & wooden door
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, 0.16), woodMat);
  door.position.set(0, 1.5, 2.72);
  group.add(door);

  [-1.9, 1.9].forEach((wx) => {
    const winFront = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 0.14), glowWindowMat);
    winFront.position.set(wx, 2.35, 2.72);
    group.add(winFront);

    const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 1.2), glowWindowMat);
    winSide.position.set(wx > 0 ? 3.32 : -3.32, 2.35, 0);
    group.add(winSide);
  });

  // Festive Christmas tree next to house
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const xmasTree = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.1, 8), treeMat);
  xmasTree.position.set(-4.3, 1.65, 2.2);
  group.add(xmasTree);

  const treeStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.8 }),
  );
  treeStar.position.set(-4.3, 3.35, 2.2);
  group.add(treeStar);

  // Vertical beacon guide beam & landing halo
  const beaconColor = isChallengeHouse ? 0xf59e0b : 0x38bdf8;
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.8, 22, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: beaconColor,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beaconBeam.position.set(0, 14, 0);
  group.add(beaconBeam);

  const beaconRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.22, 8, 24),
    new THREE.MeshStandardMaterial({
      color: beaconColor,
      emissive: beaconColor,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
  );
  beaconRing.rotation.x = Math.PI / 2;
  beaconRing.position.set(0, 7.2, 0);
  group.add(beaconRing);

  return {
    id,
    label,
    group,
    beaconBeam,
    beaconRing,
    isChallengeHouse,
    delivered: false,
    position: new THREE.Vector3(),
  };
}

/**
 * Composite 3D models of the 6 iconic Mato Grosso historical & regional landmarks.
 */
export function createLandmarkModel(type: MissionCity['landmarkType']): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 });
  const warmStoneMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.76 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.85,
    roughness: 0.2,
    emissive: 0xd97706,
    emissiveIntensity: 0.4,
  });
  const redSandstoneMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.9 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.3,
  });

  if (type === 'itauba_portal') {
    // Portal de Itaúba + Ponte sobre o Rio Teles Pires
    const river = new THREE.Mesh(new THREE.PlaneGeometry(180, 26), waterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.08, 0);
    group.add(river);

    [-15, 15].forEach((xPillar) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 17, 2.8), woodMat);
      pillar.position.set(xPillar, 8.5, 0);
      group.add(pillar);
    });

    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(34, 2.6, 3.2), woodMat);
    archBeam.position.set(0, 17.5, 0);
    group.add(archBeam);

    const roofPitch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 4.5, 35, 3),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 }),
    );
    roofPitch.rotation.z = Math.PI / 2;
    roofPitch.position.set(0, 20.2, 0);
    group.add(roofPitch);

    const star = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), goldMat);
    star.position.set(0, 23.2, 0);
    group.add(star);
  } else if (type === 'sinop_catedral') {
    // Catedral Sagrado Coração de Jesus (modernist angled silhouette)
    const base = new THREE.Mesh(new THREE.BoxGeometry(24, 3, 20), stoneMat);
    base.position.y = 1.5;
    group.add(base);

    const nave = new THREE.Mesh(new THREE.ConeGeometry(14, 24, 4), warmStoneMat);
    nave.rotation.y = Math.PI / 4;
    nave.position.y = 14;
    group.add(nave);

    const bellTower = new THREE.Mesh(new THREE.BoxGeometry(3.6, 32, 3.6), stoneMat);
    bellTower.position.set(14, 16, 4);
    group.add(bellTower);

    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.5, 0.9), goldMat);
    crossV.position.set(14, 35, 4);
    group.add(crossV);

    const crossH = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.9), goldMat);
    crossH.position.set(14, 36.2, 4);
    group.add(crossH);

    const roseWindow = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 20),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.5 }),
    );
    roseWindow.position.set(0, 12, 8.2);
    group.add(roseWindow);
  } else if (type === 'sorriso_silos') {
    // Trio of giant metallic grain silos with catwalk & illuminated Christmas star
    const siloMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.78, roughness: 0.28 });
    [-11, 0, 11].forEach((sx, idx) => {
      const h = idx === 1 ? 22 : 18;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, h, 20), siloMat);
      body.position.set(sx, h / 2, 0);
      group.add(body);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(4.9, 3.8, 20), goldMat);
      cap.position.set(sx, h + 1.9, 0);
      group.add(cap);
    });

    const catwalk = new THREE.Mesh(new THREE.BoxGeometry(28, 1.1, 2.2), goldMat);
    catwalk.position.set(0, 19.5, 0);
    group.add(catwalk);

    const star = new THREE.Mesh(new THREE.OctahedronGeometry(2.5, 0), goldMat);
    star.position.set(0, 29, 0);
    group.add(star);
  } else if (type === 'nobres_lagoa') {
    // Lagoa das Araras: turquoise lagoon, limestone rock hills & buriti palms
    const lagoon = new THREE.Mesh(new THREE.CircleGeometry(26, 28), waterMat);
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.y = 0.1;
    group.add(lagoon);

    const limestoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88 });
    const rock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(8.5, 1), limestoneMat);
    rock1.scale.set(1.4, 1.8, 1.1);
    rock1.position.set(-16, 6, -6);
    group.add(rock1);

    // Buriti palm grove
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
    [
      [-10, 8],
      [12, 6],
      [16, -6],
      [-6, -12],
    ].forEach(([bx, bz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 15, 8), woodMat);
      trunk.position.set(bx, 7.5, bz);
      group.add(trunk);

      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), leafMat);
      crown.position.set(bx, 15.2, bz);
      group.add(crown);
    });
  } else if (type === 'chapada_veu') {
    // Paredões avermelhados + Cachoeira Véu de Noiva + Igreja de Sant'Ana
    const mesa = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 28, 7), redSandstoneMat);
    mesa.position.set(-10, 14, -4);
    group.add(mesa);

    const waterfall = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 27),
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      }),
    );
    waterfall.position.set(-6, 13.5, 16.5);
    group.add(waterfall);

    // Colonial church Sant'Ana on top right ridge
    const churchBody = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 12), warmStoneMat);
    churchBody.position.set(14, 4, 4);
    group.add(churchBody);

    const churchRoof = new THREE.Mesh(
      new THREE.ConeGeometry(8.5, 4.5, 4),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 }),
    );
    churchRoof.rotation.y = Math.PI / 4;
    churchRoof.position.set(14, 10.2, 4);
    group.add(churchRoof);
  } else {
    // Cuiabá: Igreja de Nossa Senhora do Rosário e São Benedito + Rio Cuiabá + Árvore de Natal Gigante
    const nave = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 22), warmStoneMat);
    nave.position.y = 6;
    group.add(nave);

    const pediment = new THREE.Mesh(new THREE.ConeGeometry(8.5, 5.5, 4), goldMat);
    pediment.rotation.y = Math.PI / 4;
    pediment.position.set(0, 14.5, 9);
    group.add(pediment);

    [-7.5, 7.5].forEach((tx) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 20, 4.2), warmStoneMat);
      tower.position.set(tx, 10, 9.5);
      group.add(tower);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.3, 12, 12), goldMat);
      dome.position.set(tx, 21, 9.5);
      group.add(dome);
    });

    // Giant Illuminated Cuiabá Christmas Tree beside the church
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.72 });
    const tree = new THREE.Mesh(new THREE.ConeGeometry(6.5, 22, 12), treeMat);
    tree.position.set(-20, 11, 2);
    group.add(tree);

    const topStar = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), goldMat);
    topStar.position.set(-20, 23.2, 2);
    group.add(topStar);
  }

  return group;
}

export type ObstacleCollisionMaterial = 'metal' | 'wood' | 'soft';

export interface ObstacleEntity {
  id: string;
  variant: 'balloon' | 'cloud' | 'drone' | 'rock';
  collisionMaterial: ObstacleCollisionMaterial;
  group: THREE.Group;
  position: THREE.Vector3;
  baseX: number;
  baseY: number;
  radius: number;
  swaySpeed: number;
  swayRange: number;
  phase: number;
  hitCooldown: number;
}

export function createObstacleModel(
  id: string,
  variant: 'balloon' | 'cloud' | 'drone' | 'rock',
): ObstacleEntity {
  const group = new THREE.Group();

  if (variant === 'balloon') {
    const envelopeMat = new THREE.MeshStandardMaterial({
      color: Math.random() > 0.5 ? 0xdc2626 : 0xf59e0b,
      roughness: 0.45,
      metalness: 0.1,
    });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
    const envelope = new THREE.Mesh(new THREE.SphereGeometry(2.1, 16, 14), envelopeMat);
    envelope.scale.set(1, 1.25, 1);
    envelope.position.y = 1.6;
    group.add(envelope);

    const stripe = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.22, 8, 18), stripeMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 1.6;
    group.add(stripe);

    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.9, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 }),
    );
    basket.position.y = -1.7;
    group.add(basket);
  } else if (variant === 'cloud') {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.92,
      emissive: 0x334155,
      emissiveIntensity: 0.35,
    });
    const puffs: Array<[number, number, number, number]> = [
      [0, 0, 0, 1.9],
      [-1.5, -0.2, 0.3, 1.4],
      [1.6, -0.1, -0.2, 1.5],
      [0.3, 1.0, 0, 1.3],
    ];
    puffs.forEach(([px, py, pz, pr]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 1), cloudMat);
      puff.position.set(px, py, pz);
      group.add(puff);
    });
    const bolt = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 2.0, 5),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.0 }),
    );
    bolt.rotation.x = Math.PI;
    bolt.position.y = -1.7;
    group.add(bolt);
  } else if (variant === 'drone') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.8 });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.25, 0), bodyMat);
    group.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.16, 8, 20), glowMat);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  } else {
    // Sandstone / limestone floating spire obstacle
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88 });
    const main = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), rockMat);
    main.scale.set(1.1, 1.4, 1.0);
    group.add(main);
    const warningRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.12, 6, 18),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.2 }),
    );
    warningRing.rotation.x = Math.PI / 2;
    group.add(warningRing);
  }

  const collisionMaterial: ObstacleCollisionMaterial =
    variant === 'drone' ? 'metal' : variant === 'cloud' ? 'soft' : 'wood';

  return {
    id,
    variant,
    collisionMaterial,
    group,
    position: new THREE.Vector3(),
    baseX: 0,
    baseY: 11,
    radius: 2.75,
    swaySpeed: 0.9 + Math.random() * 0.9,
    swayRange: 2.5 + Math.random() * 3.5,
    phase: Math.random() * Math.PI * 2,
    hitCooldown: 0,
  };
}

export interface PortalEntity {
  id: string;
  label: string;
  group: THREE.Group;
  barrierMesh: THREE.Mesh;
  zPosition: number;
  unlocked: boolean;
}

/**
 * Monumental Christmas Spelling & Grammar Portal Gate spanning the flight path.
 */
export function createPortalGate(id: string, label: string, zPosition: number): PortalEntity {
  const group = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.88,
    roughness: 0.18,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
  });

  [-16, 16].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 24, 12), pillarMat);
    col.position.set(px, 12, 0);
    group.add(col);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 12), goldMat);
    cap.position.set(px, 24.2, 0);
    group.add(cap);
  });

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-16, 23.5, 0),
    new THREE.Vector3(-8, 28, 0),
    new THREE.Vector3(0, 29.5, 0),
    new THREE.Vector3(8, 28, 0),
    new THREE.Vector3(16, 23.5, 0),
  ]);
  const arch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 24, 0.95, 10, false), goldMat);
  group.add(arch);

  const starCrown = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), goldMat);
  starCrown.position.set(0, 32, 0);
  group.add(starCrown);

  // Translucent barrier veil that disappears once Ortografia/Gramática challenge is solved
  const barrierMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(31, 24),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  barrierMesh.position.set(0, 13, 0);
  group.add(barrierMesh);

  group.position.set(0, 0, zPosition);

  return {
    id,
    label,
    group,
    barrierMesh,
    zPosition,
    unlocked: false,
  };
}

export interface KnowledgeCollectibleEntity {
  id: string;
  fact: import('../types/game').KnowledgeCollectibleFact;
  group: THREE.Group;
  haloRing: THREE.Mesh;
  sparkleOrbit: THREE.Group;
  position: THREE.Vector3;
  baseY: number;
  phase: number;
  collected: boolean;
  collectAnim: number;
}

/**
 * Floating 3D Knowledge Collectible medallion (golden letters or magical numbers).
 * Composite multi-part assembly: metallic coin body, beveled outer rim,
 * double-sided high-contrast glyph plates, tilted glowing halo ring, and orbiting star facets.
 */
export function createKnowledgeCollectible(
  id: string,
  fact: import('../types/game').KnowledgeCollectibleFact,
  glyphTexture: THREE.CanvasTexture,
): KnowledgeCollectibleEntity {
  const group = new THREE.Group();
  const isLetter = fact.kind === 'letter';

  const metalColor = isLetter ? 0xfacc15 : 0x38bdf8;
  const emissiveColor = isLetter ? 0xd97706 : 0x0284c7;
  const rimAccentColor = isLetter ? 0xfef08a : 0xbae6fd;

  // 1. Metallic coin core cylinder (rotated so flat faces face +/- Z along flight corridor)
  const coreMat = new THREE.MeshStandardMaterial({
    color: metalColor,
    metalness: 0.85,
    roughness: 0.22,
    emissive: emissiveColor,
    emissiveIntensity: 0.32,
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.26, 28), coreMat);
  core.rotation.x = Math.PI / 2;
  group.add(core);

  // 2. Sculpted outer metallic torus rim
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimAccentColor,
    metalness: 0.92,
    roughness: 0.16,
    emissive: emissiveColor,
    emissiveIntensity: 0.45,
  });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.14, 12, 28), rimMat);
  group.add(rim);

  // 3. Front & back crisp CanvasTexture glyph faces (offset +/- 0.145 on Z to prevent Z-fighting)
  const faceMat = new THREE.MeshStandardMaterial({
    map: glyphTexture,
    roughness: 0.34,
    metalness: 0.18,
    emissive: emissiveColor,
    emissiveMap: glyphTexture,
    emissiveIntensity: 0.24,
  });
  const faceGeo = new THREE.CircleGeometry(1.34, 28);
  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.z = 0.145;
  group.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.position.z = -0.145;
  backFace.rotation.y = Math.PI;
  group.add(backFace);

  // 4. Tilted outer luminous halo ring
  const haloMat = new THREE.MeshStandardMaterial({
    color: isLetter ? 0xfde047 : 0x7dd3fc,
    emissive: isLetter ? 0xf59e0b : 0x0ea5e9,
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.5,
  });
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.065, 8, 28), haloMat);
  haloRing.rotation.x = Math.PI * 0.32;
  haloRing.rotation.y = Math.PI * 0.18;
  group.add(haloRing);

  // 5. Twin orbiting diamond star facets
  const sparkleOrbit = new THREE.Group();
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: isLetter ? 0xfacc15 : 0x38bdf8,
    emissiveIntensity: 1.5,
    roughness: 0.15,
    metalness: 0.4,
  });
  const starGeo = new THREE.OctahedronGeometry(0.24, 0);
  const starA = new THREE.Mesh(starGeo, starMat);
  starA.position.set(2.05, 0.35, 0);
  sparkleOrbit.add(starA);

  const starB = new THREE.Mesh(starGeo, starMat);
  starB.position.set(-2.05, -0.35, 0);
  sparkleOrbit.add(starB);

  group.add(sparkleOrbit);

  return {
    id,
    fact,
    group,
    haloRing,
    sparkleOrbit,
    position: new THREE.Vector3(),
    baseY: 11.5,
    phase: Math.random() * Math.PI * 2,
    collected: false,
    collectAnim: 0,
  };
}
