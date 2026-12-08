import { useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/ui/Icon';
import styles from './PreviewPane.module.css';

interface PreviewPaneProps {
  html: string;
  visible: boolean;
  onExit: () => void;
  onPractice: () => void;
}

export function PreviewPane({
  html,
  visible,
  onExit,
  onPractice,
}: PreviewPaneProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (visible) viewportRef.current?.focus({ preventScroll: true });
  }, [visible]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape') return;

    event.preventDefault();
    onExit();
  }

  return (
    <main className={styles.preview} hidden={!visible}>
      <div
        ref={viewportRef}
        className={styles.viewport}
        role="region"
        aria-label="网页预览"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <iframe
          className={styles.frame}
          title="HTML 页面预览"
          srcDoc={html}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
        />
      </div>
      <footer className={styles.toolbar}>
        <Button variant="plain" onClick={onExit}>
          <Icon name="arrow-left" />
          返回编辑
        </Button>
        <Button variant="secondary" onClick={onPractice}>
          <Icon name="puzzle" />
          拖动验证练习
        </Button>
      </footer>
    </main>
  );
}
