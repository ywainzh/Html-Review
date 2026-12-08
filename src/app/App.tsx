import { PreviewPane } from '../features/preview/components/PreviewPane';
import { SourceEditor } from '../features/preview/components/SourceEditor';
import { useHtmlPreview } from '../features/preview/hooks/useHtmlPreview';
import { VerificationPractice } from '../features/verification/components/VerificationPractice';
import { useViewportHeight } from './useViewportHeight';

export function App() {
  useViewportHeight();
  const {
    draft,
    setDraft,
    snapshot,
    isPreview,
    isPractice,
    openPreview,
    closePreview,
    openPractice,
    closePractice,
  } = useHtmlPreview();

  return (
    <>
      <SourceEditor
        value={draft}
        visible={!isPreview && !isPractice}
        onChange={setDraft}
        onPreview={openPreview}
        onPractice={openPractice}
      />
      {isPreview && snapshot && (
        <PreviewPane
          key={snapshot.id}
          html={snapshot.document}
          visible={!isPractice}
          onExit={closePreview}
          onPractice={openPractice}
        />
      )}
      {isPractice && (
        <VerificationPractice
          onExit={closePractice}
          returnLabel={isPreview ? '返回预览' : '返回编辑'}
        />
      )}
    </>
  );
}
