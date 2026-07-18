export function ShortcutsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="modal-overlay shortcuts-overlay" onClick={onClose}>
      <div className="shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ops-header">
          <h3>Keyboard shortcuts</h3>
          <button type="button" onClick={onClose}>
            ✕
          </button>
        </div>
        <dl className="shortcut-list">
          <div>
            <dt><kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>K</kbd></dt>
            <dd>Command palette</dd>
          </div>
          <div>
            <dt><kbd>/</kbd></dt>
            <dd>Focus search</dd>
          </div>
          <div>
            <dt><kbd>?</kbd></dt>
            <dd>Show this panel</dd>
          </div>
          <div>
            <dt><kbd>Esc</kbd></dt>
            <dd>Close panels</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
