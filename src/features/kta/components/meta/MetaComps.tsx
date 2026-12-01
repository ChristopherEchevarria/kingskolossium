/***
 * Path: /kingskolossium/src/features/kta/components/meta/MetaComps.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: The most played 3-class comps of the filtered meta (pick order ignored) with their
 *   share of drafts, W-D-L and win %.
 ***/

import type { KtaMetaComp } from '../../../../api/kta';
import { useBreedLookup } from '../../hooks/useBreedLookup';
import { useKtaT, type KtaKey } from '../../i18n';
import { ClassIcon } from '../ClassIcon';
import { Wdl, pct } from './MetaBits';

interface MetaCompsProps {
  comps:    KtaMetaComp[];
  titleKey?: KtaKey;
}

export function MetaComps({ comps, titleKey = 'topCompsTitle' }: MetaCompsProps) {
  const t = useKtaT();
  const lookup = useBreedLookup();
  return (
    <div className="kta-panel p-4 flex flex-col gap-2">
      <h4 className="kta-small kta-lilac uppercase font-bold">{t(titleKey)}</h4>
      <div className="overflow-x-auto">
        <table className="kta-table">
          <thead>
            <tr>
              <th>{t('colComp')}</th>
              <th className="kta-num">{t('colGames')}</th>
              <th className="kta-num">{t('colShare')}</th>
              <th>{t('colRecord')}</th>
              <th className="kta-num">{t('colWinPct')}</th>
            </tr>
          </thead>
          <tbody>
            {comps.map((c) => {
              const names = c.breed_ids.map((id) => lookup(id).name).join(' · ');
              return (
                <tr key={c.breed_ids.join('-')}>
                  <td>
                    <span className="flex items-center gap-2" title={names}>
                      {c.breed_ids.map((id) => <ClassIcon key={id} breedId={id} size={32} />)}
                      <span className="kta-small kta-muted ml-2 hidden md:inline">{names}</span>
                    </span>
                  </td>
                  <td className="kta-num font-bold">{c.games}</td>
                  <td className="kta-num">{pct(c.share)}</td>
                  <td><Wdl wins={c.wins} draws={c.draws} losses={c.losses} /></td>
                  <td className="kta-num">{pct(c.win_pct)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default MetaComps;
