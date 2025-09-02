import { useEffect, useCallback } from 'react';

interface ShortcutConfig {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  action: () => void;
  preventDefault?: boolean;
}

export const useKeyboardShortcuts = (shortcuts: ShortcutConfig[]) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const { key, ctrlKey, shiftKey, altKey, metaKey } = event;
      
      for (const shortcut of shortcuts) {
        const {
          key: shortcutKey,
          ctrl = false,
          shift = false,
          alt = false,
          meta = false,
          action,
          preventDefault = true,
        } = shortcut;

        if (
          key.toLowerCase() === shortcutKey.toLowerCase() &&
          ctrlKey === ctrl &&
          shiftKey === shift &&
          altKey === alt &&
          metaKey === meta
        ) {
          if (preventDefault) {
            event.preventDefault();
          }
          action();
          break;
        }
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};

// 预定义的快捷键配置
export const SHORTCUTS = {
  UNDO: { key: 'z', ctrl: true },
  REDO: { key: 'y', ctrl: true },
  SAVE: { key: 's', ctrl: true },
  OPEN: { key: 'o', ctrl: true },
  DELETE: { key: 'Delete' },
  SELECT_ALL: { key: 'a', ctrl: true },
  COPY: { key: 'c', ctrl: true },
  PASTE: { key: 'v', ctrl: true },
  CUT: { key: 'x', ctrl: true },
  ZOOM_IN: { key: '=', ctrl: true },
  ZOOM_OUT: { key: '-', ctrl: true },
  ZOOM_RESET: { key: '0', ctrl: true },
} as const;
