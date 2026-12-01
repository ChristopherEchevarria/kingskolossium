/***
 * Path: /kingskolossium/src/features/kta/components/RecordLine.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: A team record in KTA colours (green W, grey D, red L). Forfeits and byes are
 *   labelled on the side they count for: "31 W (2 by forfeit) - 0 D - 20 L (1 by forfeit)".
 ***/

import type { KtaRecord } from '../../../api/kta';
import { useKtaT } from '../i18n';

interface RecordLineProps {
  record:   KtaRecord;
  compact?: boolean;   // tables: smaller, details on hover
}

export function RecordLine({ record, compact = false }: RecordLineProps) {
  const t = useKtaT();

  const winNotes = [
    record.wins_by_forfeit ? t('byForfeit', { n: record.wins_by_forfeit }) : null,
    record.wins_by_bye     ? t('byBye',     { n: record.wins_by_bye })     : null,
  ].filter(Boolean).join(', ');
  const lossNotes = record.losses_by_forfeit ? t('byForfeit', { n: record.losses_by_forfeit }) : '';

  if (compact) {
    const title = [
      `${t('winsTitle')}: ${record.wins}${winNotes ? ` (${winNotes})` : ''}`,
      `${t('drawsTitle')}: ${record.draws}`,
      `${t('lossesTitle')}: ${record.losses}${lossNotes ? ` (${lossNotes})` : ''}`,
    ].join('\n');
    return (
      <span className="font-bold whitespace-nowrap" title={title}>
        <span className="kta-win">{record.wins}{t('w')}{record.wins_by_forfeit + record.wins_by_bye ? '*' : ''}</span>
        <span className="kta-draw"> - {record.draws}{t('d')} - </span>
        <span className="kta-loss">{record.losses}{t('l')}{record.losses_by_forfeit ? '*' : ''}</span>
      </span>
    );
  }

  return (
    <div className="kta-record">
      <span className="kta-win">{record.wins} {t('w')}</span>
      {winNotes && <small className="kta-win">({winNotes})</small>}
      <span className="kta-draw">- {record.draws} {t('d')} -</span>
      <span className="kta-loss">{record.losses} {t('l')}</span>
      {lossNotes && <small className="kta-loss">({lossNotes})</small>}
    </div>
  );
}

export default RecordLine;
