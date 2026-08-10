'use client';

import { useEffect, useCallback } from 'react';
import { useEditorStore } from './useEditorStore';

interface ShortcutHandlers {
  onNewFile: () => void;
  onSave: () => void;
  onSearch: () => void;
  onToggleSidebar: () => void;
  onToggleTerminal: () => void;
  onToggleChat: () => void;
  onSettings: () => void;
  onRun: () => void;
}

export function useKeyboardShortcuts({
  onNewFile,
  onSave,
  onSearch,
  onToggleSidebar,
  onToggleTerminal,
  onToggleChat,
  onSettings,
  onRun,
}: ShortcutHandlers) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;

      if (ctrl && shift && e.key === 'F') {
        e.preventDefault();
        onSearch();
      } else if (ctrl && shift && e.key === 'C') {
        e.preventDefault();
        onToggleChat();
      } else if (ctrl && e.key === 'b') {
        e.preventDefault();
        onToggleSidebar();
      } else if (ctrl && e.key === 'j') {
        e.preventDefault();
        onToggleTerminal();
      } else if (ctrl && e.key === 'n') {
        e.preventDefault();
        onNewFile();
      } else if (ctrl && e.key === 's') {
        e.preventDefault();
        onSave();
      } else if (ctrl && e.key === ',') {
        e.preventDefault();
        onSettings();
      } else if (ctrl && e.key === 'Enter') {
        e.preventDefault();
        onRun();
      }
    },
    [onNewFile, onSave, onSearch, onToggleSidebar, onToggleTerminal, onToggleChat, onSettings, onRun]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
