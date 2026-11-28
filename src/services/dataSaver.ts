/**
 * Data Saver Service
 * Saves mobile data on Ethiopian telecom networks by preventing auto-download of heavy images/media.
 */

import { useEffect, useState } from 'react';

const DATA_SAVER_KEY = 'gerdhub_data_saver_mode_v1';
const DATA_SAVER_EVENT = 'gerdhub:data-saver-changed';

export function isDataSaverActive(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const stored = localStorage.getItem(DATA_SAVER_KEY);
    if (stored !== null) {
      return stored === '1';
    }
    // Auto-detect browser/network Save-Data header if supported
    // @ts-expect-error - Connection.saveData is standard in Chromium
    if (navigator?.connection?.saveData === true) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function setDataSaverActive(enabled: boolean): void {
  try {
    localStorage.setItem(DATA_SAVER_KEY, enabled ? '1' : '0');
    window.dispatchEvent(new CustomEvent(DATA_SAVER_EVENT, { detail: enabled }));
  } catch {
    // Ignore storage errors
  }
}

export function useDataSaver(): [boolean, (val: boolean) => void] {
  const [active, setActive] = useState<boolean>(() => isDataSaverActive());

  useEffect(() => {
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      if (typeof customEvent.detail === 'boolean') {
        setActive(customEvent.detail);
      } else {
        setActive(isDataSaverActive());
      }
    };
    window.addEventListener(DATA_SAVER_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(DATA_SAVER_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const toggle = (val: boolean) => {
    setDataSaverActive(val);
    setActive(val);
  };

  return [active, toggle];
}
