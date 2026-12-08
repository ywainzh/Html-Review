import { getPreset } from '../lib/trainingPresets';
import type { PatternKind } from '../lib/trainingPresets';

interface PatternSceneProps {
  id: string;
  presetId: PatternKind;
  seed: number;
}

// Seeded variation keeps the background and the clipped piece identical.
function sample(seed: number, index: number) {
  const value = Math.sin(seed * 0.017 + index * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

export function PatternScene({ id, presetId, seed }: PatternSceneProps) {
  const preset = getPreset(presetId);
  const { colors, background } = preset;
  const random = (index: number) => sample(seed, index);
  const lines = Array.from({ length: 36 }, (_, index) => index);
  const cells = Array.from({ length: 150 }, (_, index) => index);

  return (
    <g id={id}>
      <rect width="320" height="180" fill={background} />
      {presetId === 'snow' && (
        <>
          {lines.map((i) => (
            <path
              key={i}
              d={`M-20 ${i * 7 - 20} Q${80 + random(i) * 80} ${i * 7 - 50} 340 ${i * 7 + 20}`}
              fill="none"
              stroke={colors[i % 3]}
              strokeWidth={1 + random(i + 90) * 3}
            />
          ))}
          {cells.map((i) => (
            <ellipse
              key={i}
              cx={random(i + 40) * 320}
              cy={random(i + 400) * 180}
              rx={0.4 + random(i + 700) * 2.8}
              ry="0.65"
              fill={colors[0]}
              opacity="0.7"
            />
          ))}
        </>
      )}
      {presetId === 'fog' && (
        <>
          {lines.slice(0, 18).map((i) => (
            <path
              key={i}
              d={`M-30 ${i * 13 - 15} Q${40 + random(i) * 110} ${i * 13 - 35} ${180 + random(i + 70) * 80} ${i * 13 + 8} T350 ${i * 13 - 3} V180 H-30Z`}
              fill={colors[i % 3]}
              opacity="0.18"
            />
          ))}
          {cells.slice(0, 60).map((i) => (
            <ellipse
              key={i}
              cx={random(i + 50) * 320}
              cy={random(i + 150) * 180}
              rx={5 + random(i + 80) * 28}
              ry={1 + random(i + 210) * 4}
              fill={colors[i % 3]}
              opacity="0.18"
            />
          ))}
        </>
      )}
      {(presetId === 'ceramic' || presetId === 'mosaic') &&
        cells.map((i) => {
          const column = i % 15;
          const row = Math.floor(i / 15);
          const x = column * 23 - 8 + random(i) * 8;
          const y = row * 20 - 8 + random(i + 80) * 7;
          return (
            <path
              key={i}
              d={`M${x} ${y} l${18 + random(i + 20) * 5} 3 2 ${17 + random(i + 30) * 6} -22 -2Z`}
              fill={
                presetId === 'ceramic'
                  ? colors[i % 3]
                  : colors[Math.floor(random(i + 900) * 3)]
              }
              fillOpacity={presetId === 'ceramic' ? '0.16' : '0.5'}
              stroke={colors[0]}
              strokeWidth={presetId === 'ceramic' ? '0.55' : '1'}
            />
          );
        })}
      {presetId === 'marble' &&
        lines.map((i) => {
          const y = i * 9 - 50;
          return (
            <g
              key={i}
              fill="none"
              stroke={colors[i % 3]}
              opacity={0.35 + random(i + 50) * 0.3}
            >
              <path
                d={`M-20 ${y} C60 ${y - 20} 75 ${y + 40} 155 ${y + 30} S230 ${y + 110} 345 ${y + 75}`}
                strokeWidth={0.4 + random(i) * 2}
              />
              <path
                d={`M${80 + random(i + 20) * 130} ${y + 32} l-30 -15 8 -14 -20 -8`}
                strokeWidth="0.5"
              />
            </g>
          );
        })}
      {presetId === 'linen' && (
        <>
          {Array.from({ length: 90 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 4 - 15} 0 l${random(i) * 8} 180`}
              stroke={colors[i % 3]}
              strokeWidth={0.6 + random(i + 200) * 0.8}
              opacity="0.8"
            />
          ))}
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={`M0 ${i * 3.5 - 8} q160 ${random(i + 120) * 6} 320 0`}
              stroke={colors[i % 3]}
              strokeWidth="0.65"
              opacity="0.6"
            />
          ))}
          {cells.slice(0, 35).map((i) => (
            <path
              key={i}
              d={`M${random(i + 20) * 320} ${random(i + 40) * 180} l${3 + random(i) * 9} 0`}
              stroke={colors[2]}
              strokeWidth="1"
            />
          ))}
        </>
      )}
      {presetId === 'reeds' &&
        cells.slice(0, 90).map((i) => {
          const x = random(i + 60) * 360 - 20;
          const bend = random(i + 100) * 85 - 40;
          return (
            <g
              key={i}
              stroke={colors[i % 3]}
              fill={colors[i % 3]}
              opacity={0.5 + random(i + 700) * 0.4}
            >
              <path
                d={`M${x} 180 Q${x + bend} 90 ${x + bend * 1.7} -10`}
                fill="none"
                strokeWidth={0.6 + random(i) * 1.5}
              />
              <path
                d={`M${x + bend * 0.7} 100 q-20 -30 -24 -44 q27 14 24 44 M${x + bend} 75 q20 -22 29 -27 q-5 25 -29 27`}
                strokeWidth="0.3"
              />
            </g>
          );
        })}
      {presetId === 'leaves' &&
        cells.slice(0, 95).map((i) => {
          const x = random(i + 70) * 350 - 15;
          const y = random(i + 170) * 200 - 10;
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${random(i + 20) * 360})`}
            >
              <path
                d="M-18 0 Q-6 -14 17 0 Q-6 14 -18 0"
                fill={colors[i % 3]}
                opacity="0.75"
              />
              <path
                d="M-17 0h31m-21 0 5-5m0 5 6 5"
                fill="none"
                stroke={background}
                strokeWidth="0.7"
              />
            </g>
          );
        })}
      {presetId === 'gravel' &&
        cells.map((i) => {
          const x = (i % 15) * 24 + random(i) * 6 - 8;
          const y = Math.floor(i / 15) * 20 + random(i + 90) * 6 - 8;
          return (
            <g key={i}>
              <path
                d={`M${x} ${y} l14 -3 8 10 -5 12 -15 -2 -5 -9Z`}
                fill={colors[Math.floor(random(i + 400) * 3)]}
                stroke={background}
                strokeWidth="1"
              />
              <path
                d={`M${x + 3} ${y + 2} l7 -1 5 4`}
                fill="none"
                stroke={colors[0]}
                strokeWidth="0.7"
                opacity="0.6"
              />
            </g>
          );
        })}
      {(presetId === 'ripples' || presetId === 'dunes') &&
        lines.map((i) => {
          const y = i * 6 - 15;
          const rise = 5 + random(i + 20) * 15;
          return (
            <g key={i} fill="none">
              <path
                d={`M-20 ${y} Q60 ${y - rise} 160 ${y + 3} T340 ${y - 4}`}
                stroke={colors[i % 3]}
                strokeWidth={0.5 + random(i) * 1.7}
              />
              <path
                d={`M${random(i + 200) * 120} ${y + 2} q60 ${-rise * 0.8} 110 1`}
                stroke={colors[(i + 1) % 3]}
                strokeWidth="0.5"
                opacity="0.8"
              />
            </g>
          );
        })}
      {presetId === 'circuit' &&
        lines.map((i) => {
          const y = i * 8 - 30;
          const x = 35 + random(i + 40) * 150;
          return (
            <g
              key={i}
              stroke={colors[i % 3]}
              fill="none"
              opacity="0.75"
              strokeWidth={0.6 + random(i) * 0.7}
            >
              <path
                d={`M-10 ${y} H${x} l18 18 h${40 + random(i + 90) * 75} l20 -20 H340`}
              />
              <circle cx={x} cy={y} r="2" />
              <path d={`M${x + 40} ${y + 17} v12 l18 18`} />
            </g>
          );
        })}
    </g>
  );
}
