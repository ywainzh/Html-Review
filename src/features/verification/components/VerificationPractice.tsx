import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import {
  createChallenge,
  DIFFICULTIES,
  getPreset,
  isAligned,
  PUZZLE_SHAPES,
  START_X,
  TRAINING_PRESETS,
  TRAVEL,
} from '../lib/trainingPresets';
import type { Difficulty } from '../lib/trainingPresets';
import { PatternScene } from './PatternScene';
import styles from './VerificationPractice.module.css';

type Result = 'idle' | 'pass' | 'fail';
type PracticeStyle = 'huawei' | 'basic';

interface VerificationPracticeProps {
  onExit: () => void;
  returnLabel: string;
}

export function VerificationPractice({
  onExit,
  returnLabel,
}: VerificationPracticeProps) {
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [presetSelection, setPresetSelection] = useState('mixed');
  const [challenge, setChallenge] = useState(() =>
    createChallenge('mixed', 'hard'),
  );
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Result>('idle');
  const [isDragging, setIsDragging] = useState(false);
  const [practiceStyle, setPracticeStyle] = useState<PracticeStyle>('huawei');
  const progressRef = useRef(0);
  const dragRef = useRef<{
    pointerId: number;
    x: number;
    progress: number;
    travel: number;
  } | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const clipId = useId();
  const sceneId = useId();
  const preset = getPreset(challenge.presetId);
  const settings = DIFFICULTIES[difficulty];
  const puzzlePath = PUZZLE_SHAPES[challenge.shapeIndex]!;
  const pieceX = START_X + (progress / 100) * TRAVEL;
  const handleWidth = practiceStyle === 'huawei' ? 44 : 48;
  const visibleProgress = Number(progress.toFixed(2));

  useEffect(() => {
    sliderRef.current?.focus({ preventScroll: true });
  }, []);

  function moveTo(nextProgress: number) {
    const clamped = Math.max(0, Math.min(100, nextProgress));
    progressRef.current = clamped;
    setProgress(clamped);
  }

  function verify() {
    const x = START_X + (progressRef.current / 100) * TRAVEL;
    const passed = isAligned(x, challenge.x, difficulty);
    setResult(passed ? 'pass' : 'fail');
    if (passed) moveTo(((challenge.x - START_X) / TRAVEL) * 100);
    else if (practiceStyle === 'huawei') moveTo(0);
  }

  function reset() {
    dragRef.current = null;
    setIsDragging(false);
    moveTo(0);
    setResult('idle');
    sliderRef.current?.focus({ preventScroll: true });
  }

  function refresh() {
    setChallenge(createChallenge(presetSelection, difficulty, challenge));
    reset();
  }

  function changeDifficulty(nextDifficulty: Difficulty) {
    setDifficulty(nextDifficulty);
    setChallenge(createChallenge(presetSelection, nextDifficulty, challenge));
    reset();
  }

  function changePreset(nextPreset: string) {
    setPresetSelection(nextPreset);
    setChallenge(createChallenge(nextPreset, difficulty, challenge));
    reset();
  }

  function changeStyle(nextStyle: PracticeStyle) {
    if (nextStyle === practiceStyle) return;
    setPracticeStyle(nextStyle);
    reset();
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (result === 'pass' || dragRef.current || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const track = event.currentTarget.parentElement;
    if (!track) return;
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      progress: progressRef.current,
      travel: track.clientWidth - event.currentTarget.offsetWidth,
    };
    setResult('idle');
    setIsDragging(true);
  }

  function updateDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    moveTo(drag.progress + ((event.clientX - drag.x) / drag.travel) * 100);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== dragRef.current?.pointerId) return;
    updateDrag(event);
    dragRef.current = null;
    setIsDragging(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
    verify();
  }

  function cancelDrag() {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsDragging(false);
    moveTo(0);
    setResult('idle');
  }

  function nudge(amount: number) {
    if (result === 'pass' || dragRef.current) return;
    setResult('idle');
    moveTo(progressRef.current + amount);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onExit();
      return;
    }
    if (
      event.target !== sliderRef.current ||
      result === 'pass' ||
      dragRef.current
    )
      return;
    const step = event.shiftKey ? 5 : settings.step;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault();
        nudge(-step);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault();
        nudge(step);
        break;
      case 'Home':
      case 'End':
        event.preventDefault();
        setResult('idle');
        moveTo(event.key === 'Home' ? 0 : 100);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        verify();
        break;
    }
  }

  const practiceControls = (
    <>
      <div className={styles.adjustments}>
        <span>微调</span>
        <button
          type="button"
          className={styles.iconButton}
          aria-label="向左微调"
          disabled={result === 'pass'}
          onClick={() => nudge(-settings.step)}
        >
          <Icon name="arrow-left" />
        </button>
        <button
          type="button"
          className={styles.iconButton}
          aria-label="向右微调"
          disabled={result === 'pass'}
          onClick={() => nudge(settings.step)}
        >
          <Icon name="arrow-right" />
        </button>
        <Button variant="plain" disabled={result === 'pass'} onClick={verify}>
          验证
        </Button>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={reset}>
          重试
        </Button>
        <Button onClick={refresh}>
          <Icon name="refresh" />
          换一题
        </Button>
      </div>
    </>
  );

  return (
    <main
      className={styles.page}
      data-style={practiceStyle}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.workspace}>
        <header className={styles.header}>
          <h1>
            <Icon name="puzzle" />
            拖动验证练习
          </h1>
          <Button variant="plain" onClick={onExit}>
            <Icon name="arrow-left" />
            {returnLabel}
          </Button>
        </header>
        <div className={styles.styleSwitch} role="group" aria-label="验证样式">
          <button
            type="button"
            aria-pressed={practiceStyle === 'huawei'}
            onClick={() => changeStyle('huawei')}
          >
            华为云样式
          </button>
          <button
            type="button"
            aria-pressed={practiceStyle === 'basic'}
            onClick={() => changeStyle('basic')}
          >
            基础样式
          </button>
        </div>
        <section className={styles.trainingSettings} aria-label="培训设置">
          <div className={styles.difficulty} role="group" aria-label="验证难度">
            {(Object.keys(DIFFICULTIES) as Difficulty[]).map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={difficulty === level}
                onClick={() => changeDifficulty(level)}
              >
                {DIFFICULTIES[level].label}
              </button>
            ))}
          </div>
          <label className={styles.presetLabel}>
            <span>图案预设</span>
            <select
              value={presetSelection}
              onChange={(event) => changePreset(event.target.value)}
            >
              <option value="mixed">随机混合 · 12 组图案</option>
              {(['浅色与白色', '自然纹理', '密集纹理'] as const).map(
                (group) => (
                  <optgroup key={group} label={group}>
                    {TRAINING_PRESETS.filter(
                      (item) => item.group === group,
                    ).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </optgroup>
                ),
              )}
            </select>
          </label>
          <p className={styles.difficultyHint}>{settings.description}</p>
        </section>
        <div className={styles.content}>
          {practiceStyle === 'huawei' && (
            <p className={styles.simulationLabel}>
              华为云登录验证码 · 本地模拟
            </p>
          )}
          <section className={styles.card} aria-labelledby="verification-title">
            <div className={styles.cardHeader}>
              <h2 id="verification-title">
                {practiceStyle === 'huawei'
                  ? '请完成安全验证'
                  : '请完成拼图验证'}
              </h2>
              <button
                className={styles.iconButton}
                type="button"
                aria-label={practiceStyle === 'huawei' ? '关闭验证' : '换一题'}
                onClick={practiceStyle === 'huawei' ? onExit : refresh}
              >
                <Icon name={practiceStyle === 'huawei' ? 'close' : 'refresh'} />
              </button>
            </div>
            <div className={styles.cardBody}>
              <p className={styles.instruction} id="verification-instruction">
                拖动滑块，让拼图与缺口重合后松开。
              </p>
              <div className={styles.sceneContainer}>
                <svg
                  className={styles.scene}
                  data-preset={preset.id}
                  data-difficulty={difficulty}
                  viewBox={
                    practiceStyle === 'huawei' ? '0 0 320 160' : '0 0 320 180'
                  }
                  role="img"
                  aria-label={`验证背景拼图：${preset.name}，将拼图移到形状匹配的缺口`}
                >
                  <defs>
                    <PatternScene
                      id={sceneId}
                      presetId={preset.id}
                      seed={challenge.seed}
                    />
                    <clipPath id={clipId}>
                      <path
                        d={puzzlePath}
                        transform={`translate(${challenge.x} ${challenge.y})`}
                      />
                    </clipPath>
                  </defs>
                  <use href={`#${sceneId}`} />
                  <g aria-hidden="true">
                    {challenge.decoys.map((decoy, index) => (
                      <path
                        key={index}
                        data-puzzle-decoy="true"
                        d={PUZZLE_SHAPES[decoy.shapeIndex]}
                        transform={`translate(${decoy.x} ${decoy.y})`}
                        fill={preset.gap}
                        fillOpacity={settings.gapOpacity}
                        stroke={preset.edge}
                        strokeOpacity={settings.edgeOpacity}
                        strokeWidth={settings.edgeWidth}
                      />
                    ))}
                  </g>
                  <path
                    data-puzzle-target="true"
                    d={puzzlePath}
                    transform={`translate(${challenge.x} ${challenge.y})`}
                    fill={preset.gap}
                    fillOpacity={settings.gapOpacity}
                    stroke={preset.edge}
                    strokeOpacity={settings.edgeOpacity}
                    strokeWidth={settings.edgeWidth}
                  />
                  <g transform={`translate(${pieceX - challenge.x} 0)`}>
                    <use href={`#${sceneId}`} clipPath={`url(#${clipId})`} />
                    <path
                      data-puzzle-piece="true"
                      d={puzzlePath}
                      transform={`translate(${challenge.x} ${challenge.y})`}
                      fill="none"
                      stroke={preset.edge}
                      strokeOpacity={settings.edgeOpacity}
                      strokeWidth={settings.edgeWidth}
                    />
                  </g>
                </svg>
                {practiceStyle === 'huawei' && (
                  <button
                    type="button"
                    className={styles.sceneRefresh}
                    aria-label="刷新验证码"
                    onClick={refresh}
                  >
                    <Icon name="refresh" />
                  </button>
                )}
              </div>
              <div
                className={`${styles.track} ${styles[result]}`}
                data-dragging={isDragging}
              >
                <div
                  className={styles.fill}
                  style={{
                    width: `calc((100% - ${handleWidth}px) * ${progress / 100} + ${handleWidth}px)`,
                  }}
                />
                <span className={styles.trackLabel} aria-hidden="true">
                  {progress === 0 && !isDragging ? '向右拖动滑块' : ''}
                </span>
                <div
                  ref={sliderRef}
                  className={styles.handle}
                  style={{
                    left: `calc((100% - ${handleWidth}px) * ${progress / 100})`,
                  }}
                  role="slider"
                  tabIndex={0}
                  aria-label="拼图滑块"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={visibleProgress}
                  aria-valuetext={`${visibleProgress}%，${result === 'pass' ? '验证通过' : '按方向键调整，按回车验证'}`}
                  aria-orientation="horizontal"
                  aria-disabled={result === 'pass'}
                  aria-describedby="verification-instruction"
                  onPointerDown={handlePointerDown}
                  onPointerMove={updateDrag}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={cancelDrag}
                  onLostPointerCapture={cancelDrag}
                >
                  <Icon name={result === 'pass' ? 'check' : 'arrow-right'} />
                </div>
              </div>
              <div
                className={`${styles.result} ${styles[result]}`}
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                {result === 'idle' ? (
                  <span>等待验证</span>
                ) : (
                  <>
                    <Icon name={result === 'pass' ? 'check' : 'close'} />
                    <strong>{result === 'pass' ? 'PASS' : 'FAIL'}</strong>
                    <span>
                      {result === 'pass' ? '验证通过' : '未对准缺口，请重试'}
                    </span>
                  </>
                )}
              </div>
              {practiceStyle === 'basic' && practiceControls}
            </div>
          </section>
          <p className={styles.presetDescription}>
            <strong>{preset.name}</strong>
            {preset.description}
          </p>
          <p className={styles.note}>
            {practiceStyle === 'huawei'
              ? '拖动拼图对准缺口，松开后显示 PASS / FAIL。'
              : '模拟验证，仅供拖动练习。'}
          </p>
          {practiceStyle === 'huawei' && (
            <div className={styles.practiceTools} aria-label="练习辅助操作">
              {practiceControls}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
