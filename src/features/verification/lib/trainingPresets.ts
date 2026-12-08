export const START_X = 8;
export const TRAVEL = 248;

export type Difficulty = 'standard' | 'hard' | 'expert';
export type PatternKind =
  | 'snow'
  | 'fog'
  | 'ceramic'
  | 'marble'
  | 'linen'
  | 'reeds'
  | 'leaves'
  | 'gravel'
  | 'ripples'
  | 'circuit'
  | 'mosaic'
  | 'dunes';

interface TrainingPreset {
  id: PatternKind;
  name: string;
  description: string;
  group: '浅色与白色' | '自然纹理' | '密集纹理';
  background: string;
  colors: readonly [string, string, string];
  edge: string;
  gap: string;
}

export const TRAINING_PRESETS: readonly TrainingPreset[] = [
  {
    id: 'snow',
    name: '雪原白纹',
    description: '白色背景与浅灰细纹，寻找细微轮廓。',
    group: '浅色与白色',
    background: '#f5f6f5',
    colors: ['#e5e9e8', '#edf0ef', '#d8dfde'],
    edge: '#aebdbb',
    gap: '#c8d2d0',
  },
  {
    id: 'fog',
    name: '雾白层叠',
    description: '雾白色块交叠，边缘融入背景。',
    group: '浅色与白色',
    background: '#eff1f0',
    colors: ['#dce3e1', '#e8ecea', '#cbd5d2'],
    edge: '#c3cdca',
    gap: '#e9eeeb',
  },
  {
    id: 'ceramic',
    name: '白瓷裂纹',
    description: '细密裂纹与浅色边缘相互干扰。',
    group: '浅色与白色',
    background: '#f7f5ef',
    colors: ['#dbd8cf', '#e9e6dc', '#c9c7be'],
    edge: '#d7d4ca',
    gap: '#bcb9b0',
  },
  {
    id: 'marble',
    name: '浅白大理石',
    description: '灰白纹理穿过拼图，依靠纹理连续性对齐。',
    group: '浅色与白色',
    background: '#f1f0eb',
    colors: ['#d9d6cf', '#e6e3dd', '#c1beb7'],
    edge: '#d3d0c7',
    gap: '#bab7af',
  },
  {
    id: 'reeds',
    name: '芦苇同色',
    description: '密集枝叶中辨认与背景相近的轮廓。',
    group: '自然纹理',
    background: '#788273',
    colors: ['#9ba18d', '#5d6d60', '#b5b7a0'],
    edge: '#91a18d',
    gap: '#475a48',
  },
  {
    id: 'leaves',
    name: '秋叶重叠',
    description: '重叠叶片遮掩边缘，注意拼图凹凸方向。',
    group: '自然纹理',
    background: '#a17854',
    colors: ['#c09c68', '#84634b', '#d0b17e'],
    edge: '#b18b65',
    gap: '#594531',
  },
  {
    id: 'gravel',
    name: '灰石碎纹',
    description: '相近灰色碎石让缺口和描边不再突出。',
    group: '自然纹理',
    background: '#8f9698',
    colors: ['#b0b5b5', '#717d80', '#9fa7a8'],
    edge: '#9ba5a6',
    gap: '#505d61',
  },
  {
    id: 'dunes',
    name: '沙丘微纹',
    description: '沙色波纹与细弱边缘叠加。',
    group: '自然纹理',
    background: '#d6c2a2',
    colors: ['#bcaa8f', '#e4d4b8', '#a8967d'],
    edge: '#c4b193',
    gap: '#a48e71',
  },
  {
    id: 'linen',
    name: '亚麻细格',
    description: '重复织纹弱化位置线索，需要精细对齐。',
    group: '密集纹理',
    background: '#ccc9be',
    colors: ['#b5b4aa', '#dedcd2', '#9fa298'],
    edge: '#b9baad',
    gap: '#8c8f82',
  },
  {
    id: 'ripples',
    name: '蓝灰水纹',
    description: '相近色波纹连续穿过缺口。',
    group: '密集纹理',
    background: '#648392',
    colors: ['#88a2ac', '#466c7c', '#a5b6bd'],
    edge: '#7f9ba7',
    gap: '#3c5d6b',
  },
  {
    id: 'circuit',
    name: '深色线路',
    description: '深灰线路与暗色轮廓，练习暗部辨识。',
    group: '密集纹理',
    background: '#343b42',
    colors: ['#555f65', '#454e55', '#728086'],
    edge: '#4f5b62',
    gap: '#18242c',
  },
  {
    id: 'mosaic',
    name: '冷灰拼砖',
    description: '交错细格和形状边缘相互混淆。',
    group: '密集纹理',
    background: '#8b999f',
    colors: ['#a7b3b7', '#738990', '#bcc6c8'],
    edge: '#97a8ad',
    gap: '#51666e',
  },
];

export const DIFFICULTIES = {
  standard: {
    label: '标准',
    tolerance: 6,
    step: 1,
    edgeOpacity: 0.9,
    gapOpacity: 0.35,
    edgeWidth: 1.5,
    decoys: 0,
    description: '边缘较清楚，适合熟悉操作。',
  },
  hard: {
    label: '困难',
    tolerance: 3,
    step: 0.5,
    edgeOpacity: 0.55,
    gapOpacity: 0.2,
    edgeWidth: 0.9,
    decoys: 0,
    description: '低对比边缘，需精细对齐。',
  },
  expert: {
    label: '极限',
    tolerance: 1.5,
    step: 0.25,
    edgeOpacity: 0.35,
    gapOpacity: 0.14,
    edgeWidth: 0.65,
    decoys: 2,
    description: '更弱边缘、更严判定，并有形状干扰。',
  },
} as const;

// Fixed origins keep movement consistent while tabs and notches vary.
export const PUZZLE_SHAPES = [
  'M2 10H16C16 -2 34 -2 34 10H48V24C62 24 62 42 48 42V56H34C34 42 16 42 16 56H2V42C16 42 16 24 2 24Z',
  'M2 10H16C16 -2 34 -2 34 10H48V24C62 24 62 42 48 42V56H34C34 70 16 70 16 56H2V42C16 42 16 24 2 24Z',
  'M2 10H16C16 22 34 22 34 10H48V24C62 24 62 42 48 42V56H34C34 70 16 70 16 56H2V42C16 42 16 24 2 24Z',
  'M2 10H16C16 -2 34 -2 34 10H48V24C34 24 34 42 48 42V56H34C34 70 16 70 16 56H2V42C-10 42 -10 24 2 24Z',
] as const;

export interface TrainingChallenge {
  x: number;
  y: number;
  presetId: PatternKind;
  seed: number;
  shapeIndex: number;
  decoys: Array<{ x: number; y: number; shapeIndex: number }>;
}

export function getPreset(id: string) {
  return (
    TRAINING_PRESETS.find((preset) => preset.id === id) ?? TRAINING_PRESETS[0]!
  );
}

export function createChallenge(
  presetSelection: string,
  difficulty: Difficulty,
  previous?: TrainingChallenge,
  random = Math.random,
): TrainingChallenge {
  const choices = TRAINING_PRESETS.filter(
    (preset) => preset.id !== previous?.presetId,
  );
  const preset =
    presetSelection === 'mixed'
      ? choices[Math.floor(random() * choices.length)]!
      : getPreset(presetSelection);
  let x = 140 + Math.floor(random() * 99);
  if (previous && Math.abs(x - previous.x) < 24) x = x < 190 ? x + 48 : x - 48;
  // A tab can extend to y + 67. Keep it inside the 160-unit Huawei canvas.
  const y = 46 + Math.floor(random() * 42);
  let shapeIndex = Math.floor(random() * PUZZLE_SHAPES.length);
  if (previous && shapeIndex === previous.shapeIndex)
    shapeIndex = (shapeIndex + 1) % PUZZLE_SHAPES.length;
  const decoys: TrainingChallenge['decoys'] = [];
  const candidates = [
    { x: x < 175 ? 228 : 72, y },
    { x: 72, y: 12 },
    { x: 156, y: 12 },
    { x: 228, y: 85 },
  ];
  for (const candidate of candidates) {
    if (decoys.length >= DIFFICULTIES[difficulty].decoys) break;
    const clearOfTarget =
      Math.abs(candidate.x - x) >= 72 || Math.abs(candidate.y - y) >= 76;
    const clearOfDecoys = decoys.every(
      (decoy) =>
        Math.abs(candidate.x - decoy.x) >= 72 ||
        Math.abs(candidate.y - decoy.y) >= 76,
    );
    if (clearOfTarget && clearOfDecoys) {
      decoys.push({
        ...candidate,
        shapeIndex: (shapeIndex + decoys.length + 1) % PUZZLE_SHAPES.length,
      });
    }
  }
  return {
    x,
    y,
    presetId: preset.id,
    seed: Math.floor(random() * 1_000_000),
    shapeIndex,
    decoys,
  };
}

export function isAligned(x: number, targetX: number, difficulty: Difficulty) {
  return Math.abs(x - targetX) <= DIFFICULTIES[difficulty].tolerance;
}
