import { describe, expect, it } from 'vitest';
import {
  createChallenge,
  DIFFICULTIES,
  isAligned,
  PUZZLE_SHAPES,
  START_X,
  TRAINING_PRESETS,
  TRAVEL,
} from './trainingPresets';
import type { Difficulty, TrainingChallenge } from './trainingPresets';

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

describe('training challenges', () => {
  it('offers twelve distinct backgrounds with four pale presets and varied edges', () => {
    expect(TRAINING_PRESETS).toHaveLength(12);
    expect(
      new Set(TRAINING_PRESETS.map((preset) => preset.background)).size,
    ).toBe(12);
    expect(new Set(TRAINING_PRESETS.map((preset) => preset.edge)).size).toBe(
      12,
    );
    expect(
      TRAINING_PRESETS.filter((preset) => preset.group === '浅色与白色'),
    ).toHaveLength(4);
    expect(PUZZLE_SHAPES).toHaveLength(4);
    expect(new Set(PUZZLE_SHAPES).size).toBe(4);
  });

  it('tightens real alignment tolerance rather than only changing the appearance', () => {
    expect(isAligned(104, 100, 'standard')).toBe(true);
    expect(isAligned(104, 100, 'hard')).toBe(false);
    expect(isAligned(102, 100, 'hard')).toBe(true);
    expect(isAligned(102, 100, 'expert')).toBe(false);
    expect(isAligned(101.5, 100, 'expert')).toBe(true);
    expect(isAligned(98.49, 100, 'expert')).toBe(false);
    expect((DIFFICULTIES.expert.step * TRAVEL) / 100).toBeLessThan(
      DIFFICULTIES.expert.tolerance,
    );
  });

  it('keeps all challenges reachable, inside the image and distinct from decoys', () => {
    const random = seededRandom(17);
    for (const difficulty of ['standard', 'hard', 'expert'] as Difficulty[]) {
      let previous: TrainingChallenge | undefined;
      for (let i = 0; i < 300; i++) {
        const challenge = createChallenge(
          'mixed',
          difficulty,
          previous,
          random,
        );
        expect(challenge.x).toBeGreaterThan(START_X);
        expect(challenge.x).toBeLessThan(START_X + TRAVEL);
        expect(challenge.x + 59).toBeLessThan(320);
        expect(challenge.y + 67).toBeLessThan(160);
        expect(isAligned(START_X + TRAVEL, challenge.x, difficulty)).toBe(
          false,
        );
        if (previous) {
          expect(challenge.presetId).not.toBe(previous.presetId);
          expect(challenge.shapeIndex).not.toBe(previous.shapeIndex);
          expect(Math.abs(challenge.x - previous.x)).toBeGreaterThanOrEqual(24);
        }
        if (difficulty === 'expert')
          expect(challenge.decoys.length).toBeGreaterThan(0);
        else expect(challenge.decoys).toHaveLength(0);
        for (const decoy of challenge.decoys) {
          expect(decoy.shapeIndex).not.toBe(challenge.shapeIndex);
          expect(isAligned(decoy.x, challenge.x, difficulty)).toBe(false);
          expect(
            Math.abs(decoy.x - challenge.x) >= 72 ||
              Math.abs(decoy.y - challenge.y) >= 76,
          ).toBe(true);
        }
        previous = challenge;
      }
    }
  });

  it('retains the selected preset while changing its texture, position and shape', () => {
    const random = seededRandom(45);
    const first = createChallenge('snow', 'hard', undefined, random);
    const second = createChallenge('snow', 'hard', first, random);
    expect(second.presetId).toBe('snow');
    expect(second.seed).not.toBe(first.seed);
    expect(second.x).not.toBe(first.x);
    expect(second.shapeIndex).not.toBe(first.shapeIndex);
  });
});
