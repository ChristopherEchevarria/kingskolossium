/***
 * Path: /kingskolossium/src/features/kta/components/QueryState.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Shared loading / error / empty message box for the KTA Insight tabs.
 ***/

import { useKtaT, type KtaKey } from '../i18n';

export function QueryState({ messageKey }: { messageKey: KtaKey }) {
  const t = useKtaT();
  return <div className="kta-state">{t(messageKey)}</div>;
}

export default QueryState;
