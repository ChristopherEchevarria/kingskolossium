/***
 * Path: /kingskolossium/src/features/kta/components/TabBar.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: The tab band (styled like KTA's tournament navigation). The gear button opens a
 *   checklist to hide or show tabs; the choice is remembered (ktaStore). At least one tab stays visible.
 ***/

import { useEffect, useRef, useState } from 'react';
import { KTA_TABS, useKtaStore, type KtaTab } from '../stores/ktaStore';
import { useKtaT, type KtaKey } from '../i18n';

export const TAB_LABEL: Record<KtaTab, KtaKey> = {
  overview: 'tabOverview',
  report:   'tabReport',
  classes:  'tabClasses',
  comps:    'tabComps',
  matches:  'tabMatches',
  h2h:      'tabH2h',
};

interface TabBarProps {
  active:   KtaTab;
  onChange: (tab: KtaTab) => void;
}

export function TabBar({ active, onChange }: TabBarProps) {
  const t = useKtaT();
  const { hiddenTabs, toggleTab } = useKtaStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const visible = KTA_TABS.filter((tab) => !hiddenTabs.includes(tab));

  return (
    // the menu sits outside the band: the band's slanted clip-path would cut it off
    <div ref={menuRef} className="kta-nav relative">
      <div className="kta-nav__band">
        {visible.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`kta-nav__tab ${tab === active ? 'kta-nav__tab--active' : ''}`}
            onClick={() => onChange(tab)}
          >
            {t(TAB_LABEL[tab])}
          </button>
        ))}
        <button
          type="button"
          className="kta-nav__gear"
          title={t('tabsShown')}
          aria-label={t('tabsShown')}
          onClick={() => setMenuOpen((o) => !o)}
        >
          ⚙
        </button>
      </div>
      {menuOpen && (
          <div className="kta-tabmenu">
            <div className="kta-small kta-lilac uppercase font-bold mb-1">{t('tabsShown')}</div>
            {KTA_TABS.map((tab) => (
              <label key={tab}>
                <input
                  type="checkbox"
                  checked={!hiddenTabs.includes(tab)}
                  disabled={!hiddenTabs.includes(tab) && visible.length === 1}
                  onChange={() => toggleTab(tab)}
                />
                {t(TAB_LABEL[tab])}
              </label>
            ))}
          </div>
      )}
    </div>
  );
}

export default TabBar;
