"use strict";

// 游戏数值集中在此，后续平衡只改参数，不把魔数散进渲染与炮台规则。
window.TankData = (() => {
  const BATTLE = {
    enemyTotal: 10,
    // 默认采用新手难度：玩家能承受多轮炮击，虎式首轮错峰且存在散布。
    playerHp: 180,
    enemyHp: 104,
    playerDamage: 80,
    enemyDamage: 10,
    // 坦克主炮单发制：每次击发后必须重新装填，按住开火键不会自动连发。
    magazineSize: 1,
    playerReload: 0.8,
    enemyReload: 5.2,
    enemyRange: 1300,
    playerRange: 2200,
    enemyAimBias: 0.065,
    enemySpread: 0.16,
    fireCooldown: 0.35,
    bulletSpeed: 1050,
    battleSoftCap: 480,
    comboWindow: 5.2,
    frontMultiplier: 0.65,
    sideMultiplier: 1,
    rearMultiplier: 1.45,
    frontRicochetChance: 0.12
  };

  const TANKS = {
    type99a: {
      id: "type99a",
      label: "99A 主战坦克",
      side: "cn",
      artId: "cn-99a",
      hullLength: 62,
      hullWidth: 42,
      turretLength: 23,
      barrelLength: 44,
      radius: 27,
      maxForward: 190,
      maxReverse: 100,
      maxStrafe: 92,
      boostMultiplier: 1.28,
      acceleration: 320,
      brake: 430,
      strafeAcceleration: 280,
      hullTurnRate: 2.7,
      turretTurnRate: 2.15,
      colors: {
        body: "#405d3f",
        bodyDark: "#253d2a",
        bodyLight: "#6f8759",
        track: "#1d2720",
        trackLine: "#536548",
        accent: "#b7c884",
        barrel: "#2b3529"
      }
    },
    tiger: {
      id: "tiger",
      label: "虎式重型坦克",
      shortLabel: "虎式",
      side: "enemy",
      artId: "de-tiger",
      hullLength: 66,
      hullWidth: 46,
      turretLength: 24,
      barrelLength: 46,
      radius: 29,
      turretTurnRate: 0.72,
      enemyHp: 104,
      enemyDamage: 10,
      enemyReload: 5.2,
      colors: {
        body: "#8b7149",
        bodyDark: "#57452c",
        bodyLight: "#b79a64",
        track: "#242522",
        trackLine: "#655d4d",
        accent: "#d6bd80",
        barrel: "#30302b"
      }
    },
    type97: {
      id: "type97",
      label: "日本 97 式中型坦克",
      shortLabel: "97 式",
      side: "enemy",
      artId: "jp-type97",
      hullLength: 55,
      hullWidth: 38,
      turretLength: 19,
      barrelLength: 38,
      radius: 25,
      turretTurnRate: 0.92,
      enemyHp: 48,
      enemyDamage: 7,
      enemyReload: 4.6,
      colors: {
        body: "#7b7451",
        bodyDark: "#4f4b35",
        bodyLight: "#a9a074",
        track: "#27261f",
        trackLine: "#625e4b",
        accent: "#c9bd80",
        barrel: "#343329"
      }
    },
    sherman: {
      id: "sherman",
      label: "美国谢尔曼中型坦克",
      shortLabel: "谢尔曼",
      side: "enemy",
      artId: "us-sherman",
      hullLength: 60,
      hullWidth: 42,
      turretLength: 21,
      barrelLength: 41,
      radius: 27,
      turretTurnRate: 0.82,
      enemyHp: 104,
      enemyDamage: 9,
      enemyReload: 4.9,
      colors: {
        body: "#626b48",
        bodyDark: "#3d442d",
        bodyLight: "#91986d",
        track: "#20231c",
        trackLine: "#58604a",
        accent: "#c6ca91",
        barrel: "#2d3327"
      }
    }
  };

  const WORLD = {
    width: 4400,
    height: 4000,
    playerSpawn: { x: 2200, y: 2000, angle: -Math.PI / 2 }
  };
  const SCENES = {
    "japan-coast": { label: "冲绳·庆良间蓝岸", backdrop: "japan-coast", country: "japan", groundTint: "rgba(196,173,116,.16)" },
    "japan-mountain": { label: "富士山麓", backdrop: "japan-mountain", country: "japan", groundTint: "rgba(64,78,48,.18)" },
    "japan-city": { label: "横滨·港湾都市", backdrop: "japan-city", country: "japan", groundTint: "rgba(90,102,104,.13)" },
    "germany-coast": { label: "吕根岛·白垩海岸", backdrop: "germany-coast", country: "germany", groundTint: "rgba(101,112,95,.15)" },
    "germany-mountain": { label: "巴伐利亚·阿尔卑斯山麓", backdrop: "germany-mountain", country: "germany", groundTint: "rgba(61,82,52,.18)" },
    "germany-city": { label: "科隆·莱茵港", backdrop: "germany-city", country: "germany", groundTint: "rgba(92,94,86,.15)" },
    "usa-coast": { label: "加州·大苏尔海岸", backdrop: "usa-coast", country: "usa", groundTint: "rgba(155,126,75,.14)" },
    "usa-mountain": { label: "科罗拉多·落基山口", backdrop: "usa-mountain", country: "usa", groundTint: "rgba(73,88,59,.16)" },
    "usa-city": { label: "芝加哥·密歇根湖滨", backdrop: "usa-city", country: "usa", groundTint: "rgba(92,98,96,.15)" }
  };

  // 十面合围：中心留出机动空间，四周设可摧毁掩体、硬掩体和多条换位路线。
  const OBSTACLES = [
    // 中央四柱：近身安全角，同时保留十字机动通道。
    { x: 990, y: 610, w: 70, h: 60, type: "concrete" },
    { x: 1140, y: 610, w: 70, h: 60, type: "concrete" },
    { x: 990, y: 830, w: 70, h: 60, type: "concrete" },
    { x: 1140, y: 830, w: 70, h: 60, type: "concrete" },

    // 四向硬掩体，避免所有炮线都能直接穿过中心。
    { x: 760, y: 500, w: 60, h: 150, type: "concrete" },
    { x: 1380, y: 500, w: 60, h: 150, type: "concrete" },
    { x: 760, y: 850, w: 60, h: 150, type: "concrete" },
    { x: 1380, y: 850, w: 60, h: 150, type: "concrete" },
    { x: 560, y: 720, w: 120, h: 60, type: "concrete", artVariant: "stone" },
    { x: 1520, y: 720, w: 120, h: 60, type: "concrete" },

    // 内圈木障会被持续炮火打穿，逼玩家换位。
    { x: 860, y: 600, w: 130, h: 40, type: "wood" },
    { x: 1210, y: 600, w: 130, h: 40, type: "wood" },
    { x: 860, y: 860, w: 130, h: 40, type: "wood" },
    { x: 1210, y: 860, w: 130, h: 40, type: "wood" },
    { x: 620, y: 520, w: 120, h: 40, type: "wood" },
    { x: 1460, y: 520, w: 120, h: 40, type: "wood" },
    { x: 620, y: 940, w: 120, h: 40, type: "wood", artVariant: "fallen" },
    { x: 1460, y: 940, w: 120, h: 40, type: "wood" },
    { x: 1280, y: 400, w: 110, h: 42, type: "wood" },
    { x: 1280, y: 1058, w: 110, h: 42, type: "wood" },
    { x: 540, y: 600, w: 40, h: 90, type: "wood" },
    { x: 1620, y: 600, w: 40, h: 90, type: "wood" },
    { x: 540, y: 810, w: 40, h: 90, type: "wood" },
    { x: 1620, y: 810, w: 40, h: 90, type: "wood" },

    // 中圈沙袋用于短时挡炮，摧毁后形成可穿行的新缺口。
    { x: 980, y: 460, w: 240, h: 36, type: "sandbag" },
    { x: 980, y: 1004, w: 240, h: 36, type: "sandbag" },
    { x: 700, y: 450, w: 120, h: 36, type: "sandbag" },
    { x: 1380, y: 450, w: 120, h: 36, type: "sandbag" },
    { x: 700, y: 1014, w: 120, h: 36, type: "sandbag", artVariant: "fort" },
    { x: 1380, y: 1014, w: 120, h: 36, type: "sandbag" },
    { x: 500, y: 520, w: 36, h: 120, type: "sandbag" },
    { x: 1664, y: 520, w: 36, h: 120, type: "sandbag" },
    { x: 500, y: 860, w: 36, h: 120, type: "sandbag" },
    { x: 1664, y: 860, w: 36, h: 120, type: "sandbag" },
    { x: 860, y: 400, w: 100, h: 52, type: "earth" },
    { x: 820, y: 340, w: 100, h: 52, type: "earth" },
    { x: 860, y: 1048, w: 100, h: 52, type: "earth" }
  ];

  const SPAWNS = [
    // 北队 5 座：约 1080～1185m 外环，广角先侦察、3.2× 炮长镜再精打。
    { x: 600, y: 700 },
    { x: 950, y: 250 },
    { x: 1500, y: 150 },
    { x: 2050, y: 250 },
    { x: 2400, y: 700 },
    // 南队 5 座：与北队镜像布置，全部仍在 1500m 有效射程内。
    { x: 600, y: 1900 },
    { x: 950, y: 2350 },
    { x: 1500, y: 2450 },
    { x: 2050, y: 2350 },
    { x: 2400, y: 1900 }
  ];

  // 第一关使用独立稀疏工事：只保留少量可读掩体，避免新手在复杂地图中找不到目标。
  const LEVEL_ONE_OBSTACLES = [
    { x: 1260, y: 1120, w: 160, h: 40, type: "wood" },
    { x: 1660, y: 1080, w: 60, h: 140, type: "concrete" },
    { x: 1150, y: 1400, w: 130, h: 38, type: "earth" },
    { x: 1730, y: 1470, w: 180, h: 36, type: "sandbag" },
    { x: 1390, y: 1600, w: 150, h: 40, type: "wood" },
    { x: 1850, y: 1280, w: 40, h: 120, type: "concrete" }
  ];

  const sceneRandom = (seed) => {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  };

  const shiftOldObstacles = (list) => list.map((obstacle) => ({
    ...obstacle,
    x: obstacle.x + 700,
    y: obstacle.y + 700
  }));

  const sceneCoverTypes = {
    "japan-coast": ["tree", "rock", "beachObstacle", "sandbag", "wood"],
    "japan-mountain": ["tree", "tree", "rock", "earth", "wood"],
    "japan-city": ["cityBuilding", "cityProp", "concrete", "sandbag", "rock"],
    "germany-coast": ["rock", "tree", "beachObstacle", "sandbag", "concrete"],
    "germany-mountain": ["tree", "rock", "rock", "earth", "wood"],
    "germany-city": ["cityBuilding", "cityProp", "concrete", "wood", "sandbag"],
    "usa-coast": ["tree", "rock", "beachObstacle", "sandbag", "wood"],
    "usa-mountain": ["tree", "rock", "earth", "wood", "rock"],
    "usa-city": ["cityBuilding", "cityProp", "concrete", "sandbag", "cityProp"]
  };

  const sceneGroundDetailTypes = {
    "japan-coast": ["track-ruts", "shell-crater", "casings", "sandbag-debris"],
    "japan-mountain": ["track-ruts", "shell-crater", "burn-scar", "concrete-debris"],
    "japan-city": ["track-ruts", "concrete-debris", "casings", "burn-scar"],
    "germany-coast": ["track-ruts", "shell-crater", "casings", "concrete-debris"],
    "germany-mountain": ["track-ruts", "shell-crater", "burn-scar", "sandbag-debris"],
    "germany-city": ["track-ruts", "concrete-debris", "burn-scar", "casings"],
    "usa-coast": ["track-ruts", "shell-crater", "casings", "sandbag-debris"],
    "usa-mountain": ["track-ruts", "shell-crater", "burn-scar", "concrete-debris"],
    "usa-city": ["track-ruts", "concrete-debris", "casings", "burn-scar"]
  };

  const sceneCountry = (scene) => (SCENES[scene] && SCENES[scene].country) || "germany";

  const makeCoverField = (scene, count, seed) => {
    const rand = sceneRandom(seed);
    const types = sceneCoverTypes[scene] || sceneCoverTypes.europe;
    const center = WORLD.playerSpawn;
    return Array.from({ length: count }, (_, index) => {
      const angle = index / count * Math.PI * 2 + (rand() - 0.5) * 0.34;
      const radius = 300 + rand() * 920;
      const type = types[Math.floor(rand() * types.length)];
      const horizontal = rand() > 0.48;
      let w = 54 + Math.round(rand() * 86);
      let h = 34 + Math.round(rand() * 30);
      if (type === "tree") {
        w = 34;
        h = 30;
      } else if (type === "rock") {
        w = 54 + Math.round(rand() * 46);
        h = 32 + Math.round(rand() * 24);
      } else if (type === "beachObstacle") {
        w = 42 + Math.round(rand() * 22);
        h = 42;
      } else if (type === "cityBuilding") {
        w = 94 + Math.round(rand() * 44);
        h = 42;
      } else if (type === "cityProp") {
        w = 58 + Math.round(rand() * 28);
        h = 30 + Math.round(rand() * 16);
      } else if (type === "sandbag" || type === "earth") {
        w = Math.max(w, 74);
        h = Math.min(h, 42);
      }
      if (!horizontal) [w, h] = [h, w];
      const country = sceneCountry(scene);
      let artVariant = country;
      if (type === "tree") {
        const treeVariants = {
          japan: ["japan", "japan-black-pine", "japan-bamboo-thicket"],
          germany: ["germany", "germany-alpine-spruce"],
          usa: ["usa", "usa-ponderosa-pine", "usa-scrub-oak"]
        };
        const variants = treeVariants[country] || [country];
        artVariant = variants[Math.floor(rand() * variants.length)];
      } else if (type === "rock" && country === "germany") {
        artVariant = rand() > 0.55 ? "germany-moss-rock" : "germany";
      }
      if (type === "cityBuilding") artVariant = ["brick", "warehouse", "office"][Math.floor(rand() * 3)];
      if (type === "cityProp") artVariant = ["barrier", "street", "truck"][Math.floor(rand() * 3)];
      return {
        x: Math.round(center.x + Math.cos(angle) * radius - w / 2),
        y: Math.round(center.y + Math.sin(angle) * radius - h / 2),
        w,
        h,
        type,
        artVariant
      };
    });
  };

  // 贴地细节只负责视觉，不参与碰撞、命中或击杀统计；越靠近玩家越能压住 billboard 的悬浮感。
  const makeGroundDetails = (scene, count, seed) => {
    const rand = sceneRandom(seed ^ 0x6d2b79f5);
    const center = WORLD.playerSpawn;
    const types = sceneGroundDetailTypes[scene] || ["track-ruts", "shell-crater", "casings", "burn-scar"];
    return Array.from({ length: count }, (_, index) => {
      const angle = index / count * Math.PI * 2 + (rand() - 0.5) * 0.5;
      const radius = 260 + rand() * 560;
      const type = types[Math.floor(rand() * types.length)];
      return {
        x: Math.round(center.x + Math.cos(angle) * radius),
        y: Math.round(center.y + Math.sin(angle) * radius),
        w: Math.round(48 + rand() * 54),
        h: Math.round(24 + rand() * 30),
        type: "groundDetail",
        artVariant: type,
        decorative: true
      };
    });
  };

  const makeMachineGunPosts = (scene, count, minDistance, maxDistance, seed) => {
    const rand = sceneRandom(seed);
    const center = WORLD.playerSpawn;
    const country = sceneCountry(scene);
    return Array.from({ length: count }, (_, index) => {
      const angle = -Math.PI / 2 + ((index + 0.5) / Math.max(1, count) - 0.5) * 2.2 + (rand() - 0.5) * 0.16;
      const radius = minDistance + rand() * (maxDistance - minDistance);
      return {
        x: Math.round(center.x + Math.cos(angle) * radius - 40),
        y: Math.round(center.y + Math.sin(angle) * radius - 20),
        w: 80,
        h: 40,
        type: "machineGun",
        artVariant: country,
        crewCount: 4,
        hostile: true
      };
    });
  };

  const makeArcSpawns = (count, minDistance, maxDistance, centerAngle, spread, seed) => {
    const rand = sceneRandom(seed);
    const center = WORLD.playerSpawn;
    return Array.from({ length: count }, (_, index) => {
      const ratio = count === 1 ? 0.5 : (index + 0.5) / count;
      const angle = centerAngle + (ratio - 0.5) * spread + (rand() - 0.5) * 0.035;
      const radius = minDistance + rand() * (maxDistance - minDistance);
      return {
        x: Math.round(center.x + Math.cos(angle) * radius),
        y: Math.round(center.y + Math.sin(angle) * radius)
      };
    });
  };

  const LEVELS = [
    {
      id: "okinawa-coast",
      label: "第 1 关",
      title: "庆良间蓝岸",
      scene: "japan-coast",
      enemyType: "type97",
      hint: "冲绳海岸 · 5 辆 97 式 · 海滩入门",
      intro: "冲绳庆良间海岸，5 辆日本 97 式沿滩头展开。先熟悉远距红标、炮长镜和滩头障碍。",
      enemyTotal: 5,
      obstacles: [
        ...makeMachineGunPosts("japan-coast", 1, 480, 650, 101),
        ...makeCoverField("japan-coast", 8, 1001)
      ],
      groundDetails: makeGroundDetails("japan-coast", 14, 2101),
      spawns: makeArcSpawns(5, 650, 840, -Math.PI / 2, 1.2, 101)
    },
    {
      id: "fuji-foothills",
      label: "第 2 关",
      title: "富士山麓",
      scene: "japan-mountain",
      enemyType: "type97",
      hint: "富士山地 · 6 辆 97 式 · 树木与岩坡",
      intro: "富士山麓的针叶林和熔岩坡切碎炮线。利用树木遮挡，再寻找山口的射击窗口。",
      enemyTotal: 6,
      obstacles: [
        ...makeMachineGunPosts("japan-mountain", 2, 430, 620, 102),
        ...makeCoverField("japan-mountain", 11, 1002)
      ],
      groundDetails: makeGroundDetails("japan-mountain", 18, 2102),
      spawns: makeArcSpawns(6, 900, 1100, -Math.PI / 2, 1.5, 102)
    },
    {
      id: "yokohama-harbor",
      label: "第 3 关",
      title: "横滨港湾",
      scene: "japan-city",
      enemyType: "type97",
      hint: "横滨城区 · 7 辆可移动 97 式 · 重机枪阵地",
      intro: "横滨港区的仓库和轨道形成近距离炮线。日本坦克开始移动，重机枪阵地会压制开阔街道。",
      enemyTotal: 7,
      mobile: true,
      obstacles: [
        ...makeMachineGunPosts("japan-city", 3, 360, 620, 103),
        ...makeCoverField("japan-city", 15, 1003)
      ],
      groundDetails: makeGroundDetails("japan-city", 22, 2103),
      spawns: makeArcSpawns(7, 1080, 1300, -Math.PI / 2, 2, 103)
    },
    {
      id: "ruegen-coast",
      label: "第 4 关",
      title: "吕根白崖",
      scene: "germany-coast",
      enemyType: "tiger",
      hint: "吕根海岸 · 6 辆虎式 · 白垩悬崖",
      intro: "波罗的海白垩海岸，虎式借助卵石滩和断崖部署。开局先处理远程炮台。",
      enemyTotal: 6,
      obstacles: [
        ...makeMachineGunPosts("germany-coast", 1, 430, 680, 104),
        ...makeCoverField("germany-coast", 10, 1004)
      ],
      groundDetails: makeGroundDetails("germany-coast", 16, 2104),
      spawns: makeArcSpawns(6, 900, 1120, -Math.PI / 2, 1.6, 104)
    },
    {
      id: "bavaria-alps",
      label: "第 5 关",
      title: "楚格峰麓",
      scene: "germany-mountain",
      enemyType: "tiger",
      hint: "阿尔卑斯山地 · 8 辆虎式 · 高地炮线",
      intro: "巴伐利亚山麓的巨岩、针叶林和溪谷形成分层火力。利用低洼路线换位。",
      enemyTotal: 8,
      obstacles: [
        ...makeMachineGunPosts("germany-mountain", 2, 430, 680, 105),
        ...makeCoverField("germany-mountain", 14, 1005)
      ],
      groundDetails: makeGroundDetails("germany-mountain", 21, 2105),
      spawns: makeArcSpawns(8, 1100, 1350, -Math.PI / 2, 2.2, 105)
    },
    {
      id: "cologne-city",
      label: "第 6 关",
      title: "科隆莱茵港",
      scene: "germany-city",
      enemyType: "tiger",
      hint: "科隆城区 · 9 辆可移动虎式 · 城市机枪网",
      intro: "莱茵港仓库与铁轨形成狭窄射界。虎式开始移动，重机枪阵地封锁主要街道。",
      enemyTotal: 9,
      mobile: true,
      obstacles: [
        ...makeMachineGunPosts("germany-city", 4, 340, 660, 106),
        ...makeCoverField("germany-city", 18, 1006)
      ],
      groundDetails: makeGroundDetails("germany-city", 27, 2106),
      spawns: makeArcSpawns(9, 1280, 1520, -Math.PI / 2, 2.6, 106)
    },
    {
      id: "big-sur-coast",
      label: "第 7 关",
      title: "大苏尔海岸",
      scene: "usa-coast",
      enemyType: "sherman",
      hint: "太平洋海岸 · 7 辆谢尔曼 · 远距狙击",
      intro: "大苏尔海岬视野开阔，谢尔曼藏在草坡和柏树后。红色远距标签会标出优先狙击目标。",
      enemyTotal: 7,
      obstacles: [
        ...makeMachineGunPosts("usa-coast", 2, 450, 700, 107),
        ...makeCoverField("usa-coast", 12, 1007)
      ],
      groundDetails: makeGroundDetails("usa-coast", 19, 2107),
      spawns: makeArcSpawns(7, 1100, 1320, -Math.PI / 2, 2.4, 107)
    },
    {
      id: "rocky-pass",
      label: "第 8 关",
      title: "落基山口",
      scene: "usa-mountain",
      enemyType: "sherman",
      hint: "落基山地 · 9 辆谢尔曼 · 山岩与松林",
      intro: "落基山口用巨岩和松林切出多层炮线。先清除山脊上的远程目标，再沿谷地推进。",
      enemyTotal: 9,
      obstacles: [
        ...makeMachineGunPosts("usa-mountain", 3, 400, 680, 108),
        ...makeCoverField("usa-mountain", 16, 1008)
      ],
      groundDetails: makeGroundDetails("usa-mountain", 24, 2108),
      spawns: makeArcSpawns(9, 1320, 1600, -Math.PI / 2, 3, 108)
    },
    {
      id: "chicago-lakefront",
      label: "第 9 关",
      title: "芝加哥湖滨",
      scene: "usa-city",
      enemyType: "sherman",
      hint: "芝加哥城区 · 10 辆可移动谢尔曼 · 最终合围",
      intro: "密歇根湖滨的仓储街道变成最终机动战场。谢尔曼会穿插换位，重机枪阵地封锁路口。",
      enemyTotal: 10,
      mobile: true,
      obstacles: [
        ...makeMachineGunPosts("usa-city", 5, 320, 660, 109),
        ...makeCoverField("usa-city", 20, 1009)
      ],
      groundDetails: makeGroundDetails("usa-city", 30, 2109),
      spawns: makeArcSpawns(10, 1450, 1780, -Math.PI / 2, 3.4, 109)
    }
  ];

  const OBSTACLE_TYPES = {
    concrete: {
      label: "混凝土",
      hp: 160,
      destructible: true,
      height: 58,
      fill: "#77776f",
      edge: "#aaa99d",
      pattern: "#5c5c55"
    },
    wood: {
      label: "木制掩体",
      hp: 80,
      destructible: true,
      height: 44,
      fill: "#8a5a32",
      edge: "#b47b45",
      pattern: "#5d381d"
    },
    sandbag: {
      label: "沙袋",
      hp: 80,
      destructible: true,
      height: 30,
      fill: "#9b8652",
      edge: "#c4ad72",
      pattern: "#75633a"
    },
    earth: {
      label: "土堆",
      hp: 80,
      destructible: true,
      height: 38,
      fill: "#806039",
      edge: "#b18b52",
      pattern: "#5a4126"
    },
    tree: {
      label: "战地树木",
      hp: 160,
      destructible: true,
      height: 150,
      fill: "#35472f",
      edge: "#6d7651",
      pattern: "#202b1d"
    },
    rock: {
      label: "岩石",
      hp: 240,
      destructible: true,
      height: 72,
      fill: "#77766d",
      edge: "#aaa89c",
      pattern: "#4f5049"
    },
    beachObstacle: {
      label: "滩头拒马",
      hp: 100,
      destructible: true,
      height: 48,
      fill: "#60452c",
      edge: "#94724c",
      pattern: "#382819"
    },
    cityBuilding: {
      label: "街区建筑",
      hp: null,
      destructible: false,
      height: 230,
      fill: "#55595a",
      edge: "#929795",
      pattern: "#343839"
    },
    cityProp: {
      label: "街道物件",
      hp: 180,
      destructible: true,
      height: 64,
      fill: "#4f5352",
      edge: "#8d918c",
      pattern: "#2f3331"
    },
    machineGun: {
      label: "重机枪阵地",
      hp: 120,
      destructible: true,
      height: 62,
      fill: "#65533b",
      edge: "#95805f",
      pattern: "#32291d",
      crewHp: 8,
      crewLayout: [
        { slot: 0, name: "左翼警戒兵", x: 0.04, y: 0.35, w: 0.22, h: 0.58 },
        { slot: 1, name: "主射手", x: 0.28, y: 0.43, w: 0.24, h: 0.54 },
        { slot: 2, name: "弹药手", x: 0.54, y: 0.43, w: 0.22, h: 0.52 },
        { slot: 3, name: "右翼警戒兵", x: 0.76, y: 0.35, w: 0.22, h: 0.58 }
      ]
    },
    wreck: {
      label: "坦克残骸",
      hp: null,
      destructible: false,
      height: 56,
      fill: "#252821",
      edge: "#5c5e52",
      pattern: "#11130f"
    },
    groundDetail: {
      label: "战场地面细节",
      hp: null,
      destructible: false,
      height: 0,
      fill: "#4b3d2a",
      edge: "#7b6b4e",
      pattern: "#2c2519"
    }
  };

  // 正式素材。图片异常时游戏回退到 Canvas 矢量绘制。
  const COVER_ART = {
    concrete: {
      normal: "assets/covers/concrete.webp",
      damaged: "",
      aspect: 1.9,
      variants: { stone: "assets/cover-variants/stone-wall.webp" }
    },
    sandbag: {
      normal: "assets/covers/sandbag.webp",
      damaged: "",
      aspect: 2.0,
      variants: { fort: "assets/cover-variants/sandbag-fort.webp" }
    },
    wood: {
      normal: "assets/covers/wood.webp",
      damaged: "",
      aspect: 1.85,
      variants: { fallen: "assets/cover-variants/fallen-log.webp" }
    },
    earth: { normal: "assets/covers/earth.webp", damaged: "", aspect: 2.0 },
    tree: {
      normal: "assets/props/jp-red-pine.webp",
      damaged: "",
      aspect: 0.8,
      variants: {
        japan: "assets/props/jp-red-pine.webp",
        "japan-black-pine": "assets/props/jp-black-pine.webp",
        "japan-bamboo-thicket": "assets/props/jp-dense-bamboo.webp",
        germany: "assets/props/de-beech-tree.webp",
        "germany-alpine-spruce": "assets/props/de-alpine-spruce.webp",
        usa: "assets/props/us-monterey-cypress.webp",
        "usa-ponderosa-pine": "assets/props/us-ponderosa-pine.webp",
        "usa-scrub-oak": "assets/props/us-scrub-oak.webp"
      }
    },
    rock: {
      normal: "assets/props/jp-coral-rock.webp",
      damaged: "",
      aspect: 1.4,
      variants: {
        japan: "assets/props/jp-coral-rock.webp",
        germany: "assets/props/de-limestone-rock.webp",
        "germany-moss-rock": "assets/props/de-moss-rock.webp",
        usa: "assets/props/us-granite-boulder.webp"
      }
    },
    beachObstacle: {
      normal: "assets/props/jp-beach-obstacle.webp",
      damaged: "",
      aspect: 1.4,
      variants: {
        japan: "assets/props/jp-beach-obstacle.webp",
        germany: "assets/props/de-log-barricade.webp",
        usa: "assets/props/us-hedgehog.webp"
      }
    },
    machineGun: {
      normal: "assets/props/jp-mg92-nest.webp",
      damaged: "",
      aspect: 1.8,
      variants: {
        japan: "assets/props/jp-mg92-nest.webp",
        germany: "assets/props/de-mg42-nest.webp",
        usa: "assets/props/us-m2-nest.webp"
      }
    },
    cityBuilding: {
      normal: "assets/props/city-brick-ruin.webp",
      damaged: "",
      aspect: 0.75,
      variants: {
        brick: "assets/props/city-brick-ruin.webp",
        warehouse: "assets/props/city-warehouse.webp",
        office: "assets/props/city-office.webp"
      }
    },
    cityProp: {
      normal: "assets/props/city-barrier-rubble.webp",
      damaged: "",
      aspect: 1.6,
      variants: {
        barrier: "assets/props/city-barrier-rubble.webp",
        street: "assets/props/city-street-furniture.webp",
        truck: "assets/props/city-wreck-truck.webp"
      }
    },
    wreck: {
      normal: "assets/wrecks/tank-wreck-side.webp",
      damaged: "",
      aspect: 1.9,
      variants: {
        front: "assets/wrecks/tank-wreck-front.webp",
        rear: "assets/wrecks/tank-wreck-rear.webp",
        alt: "assets/cover-variants/wreck-alt.webp"
      }
    },
    groundDetail: {
      normal: "assets/ground-details/track-ruts.webp",
      aspect: 1.6,
      variants: {
        "track-ruts": "assets/ground-details/track-ruts.webp",
        "shell-crater": "assets/ground-details/shell-crater.webp",
        casings: "assets/ground-details/casings.webp",
        "burn-scar": "assets/ground-details/burn-scar.webp",
        "concrete-debris": "assets/ground-details/concrete-debris.webp",
        "sandbag-debris": "assets/ground-details/sandbag-debris.webp"
      }
    }
  };

  const TANK_ART = {
    "cn-99a": {
      front: "assets/tanks/cn-99a-front.webp",
      side: "assets/tanks/cn-99a-side.webp",
      rear: "assets/tanks/cn-99a-rear.webp"
    },
    "ru-t90": {
      front: "assets/tanks/ru-t90-front.webp",
      side: "assets/tanks/ru-t90-side.webp",
      rear: "assets/tanks/ru-t90-rear.webp"
    },
    "us-m1a2": {
      front: "assets/tanks/us-m1a2-front.webp",
      side: "assets/tanks/us-m1a2-side.webp",
      rear: "assets/tanks/us-m1a2-rear.webp"
    },
    "jp-type97": {
      front: "assets/tanks/jp-type97-front.webp",
      side: "assets/tanks/jp-type97-side.webp",
      rear: "assets/tanks/jp-type97-rear.webp"
    },
    "us-sherman": {
      front: "assets/tanks/us-sherman-front.webp",
      side: "assets/tanks/us-sherman-side.webp",
      rear: "assets/tanks/us-sherman-rear.webp"
    },
    "de-tiger": {
      front: "assets/tanks/de-tiger-front.webp",
      side: "assets/tanks/de-tiger-side.webp",
      rear: "assets/tanks/de-tiger-rear.webp"
    }
  };

  const TANK_CATALOG = [
    { id: "cn-99a", name: "中国 99A", role: "我方", status: "当前主战", art: "assets/tanks/cn-99a-front.webp" },
    { id: "ru-t90", name: "俄罗斯 T-90", role: "我方", status: "后续可选", art: "assets/tanks/ru-t90-front.webp" },
    { id: "us-m1a2", name: "美国 M1A2", role: "我方", status: "后续可选", art: "assets/tanks/us-m1a2-front.webp" },
    { id: "de-tiger", name: "德国虎式", role: "敌方", status: "重甲 · 两炮", art: "assets/tanks/de-tiger-front.webp" },
    { id: "us-sherman", name: "美国谢尔曼", role: "敌方", status: "重甲 · 两炮", art: "assets/tanks/us-sherman-front.webp" },
    { id: "jp-type97", name: "日本 97 式", role: "敌方", status: "轻甲 · 一炮", art: "assets/tanks/jp-type97-front.webp" }
  ];

  const COCKPIT_ART = {
    "cn-99a": {
      gunner: "assets/cockpit/cn-99a-gunner.webp",
      aspect: 1364 / 768,
      screenScale: 1.28,
      aimScale: 1.035,
      muzzleX: 0.502,
      muzzleY: 0.457
    }
  };

  const BACKDROPS = {
    "japan-coast": { label: "冲绳·庆良间蓝岸", src: "assets/scenes/japan-coast.webp" },
    "japan-mountain": { label: "富士山麓", src: "assets/scenes/japan-mountain.webp" },
    "japan-city": { label: "横滨·港湾都市", src: "assets/scenes/japan-city.webp" },
    "germany-coast": { label: "吕根岛·白垩海岸", src: "assets/scenes/germany-coast.webp" },
    "germany-mountain": { label: "巴伐利亚·阿尔卑斯", src: "assets/scenes/germany-mountain.webp" },
    "germany-city": { label: "科隆·莱茵港", src: "assets/scenes/germany-city.webp" },
    "usa-coast": { label: "加州·大苏尔海岸", src: "assets/scenes/usa-coast.webp" },
    "usa-mountain": { label: "科罗拉多·落基山口", src: "assets/scenes/usa-mountain.webp" },
    "usa-city": { label: "芝加哥·密歇根湖滨", src: "assets/scenes/usa-city.webp" }
  };

  const cloneObstacles = (levelIndex = 2) => {
    const level = LEVELS[levelIndex] || LEVELS[0];
    return level.obstacles.map((obstacle) => ({ ...obstacle }));
  };
  const cloneSpawns = (levelIndex = 2) => {
    const level = LEVELS[levelIndex] || LEVELS[LEVELS.length - 1];
    return level.spawns.map((spawn) => ({ ...spawn }));
  };

  return {
    BATTLE,
    TANKS,
    WORLD,
    SCENES,
    LEVELS,
    OBSTACLE_TYPES,
    COVER_ART,
    TANK_ART,
    TANK_CATALOG,
    COCKPIT_ART,
    BACKDROPS,
    cloneObstacles,
    cloneGroundDetails: (levelIndex = 0) => {
      const level = LEVELS[levelIndex] || LEVELS[0];
      return (level.groundDetails || []).map((detail) => ({ ...detail }));
    },
    cloneSpawns
  };
})();

