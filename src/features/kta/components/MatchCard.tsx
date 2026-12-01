/***
 * Path: /kingskolossium/src/features/kta/components/MatchCard.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: One match laid out like a KTA match row: round box, team name, logo, score badge,
 *   VS, then the opponent. The scouted team is always on the left. Clicking opens the games: both comps in
 *   pick order inside the purple boxes, the map preview in the middle. A × marks each character that died:
 *   exactly when KTA reported survival for that game, otherwise all three on the losing side (a team only
 *   loses a game once its whole team is dead).
 ***/

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTeamPath } from '../hooks/useSelection';
import type { KtaGame, KtaMatch, KtaRecordKind } from '../../../api/kta';
import { API_BASE_URL } from '../../../api/client';
import { useKtaT, type KtaKey } from '../i18n';
import { ClassIcon } from './ClassIcon';

// "Round 14" -> R14, "Quarter finals" -> QF, "Grand finale" -> GF, "Round of 16" -> R16, "Day 3" -> D3
export function shortRound(label: string | null): string {
  if (!label) return '—';
  const s = label.trim();
  let m = s.match(/^Round of (\d+)$/i);       if (m) return `R${m[1]}`;
  m = s.match(/^Round (\d+)$/i);              if (m) return `R${m[1]}`;
  m = s.match(/^Day (\d+)$/i);                if (m) return `D${m[1]}`;
  if (/^quarter/i.test(s)) return 'QF';
  if (/^semi/i.test(s))    return 'SF';
  if (/^grand/i.test(s))   return 'GF';
  if (/^final/i.test(s))   return 'F';
  return s.slice(0, 4);
}

const KIND_TONE: Record<KtaRecordKind, string> = {
  win_played: 'win', win_by_forfeit: 'win', win_by_bye: 'win', draw: 'draw',
  loss_played: 'loss', loss_by_forfeit: 'loss', pending: 'pending',
};

function scoreTone(result: string | null): string {
  if (result === 'win') return 'kta-score--win';
  if (result === 'loss' || result === 'forfeit') return 'kta-score--loss';
  return '';
}

function formatWhen(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

interface CompBoxProps {
  picks: number[];
  dead:  boolean[];
  lost:  boolean;
}

function CompBox({ picks, dead, lost }: CompBoxProps) {
  const t = useKtaT();
  if (picks.length === 0) return <div className="kta-compo"><span className="kta-compo__empty">{t('noDraft')}</span></div>;
  // Survival reported -> KTA's per-character deaths. Not reported -> a lost game means all three died.
  const reported = dead.length === picks.length;
  return (
    <div className="kta-compo">
      {picks.map((breedId, i) => (
        <ClassIcon key={`${breedId}-${i}`} breedId={breedId} size={47} dead={reported ? dead[i] : lost} />
      ))}
    </div>
  );
}

function GameRow({ game }: { game: KtaGame }) {
  const t = useKtaT();
  const canceled = game.status !== 'completed';
  const mapUrl = game.map_preview_image_path
    ? `${API_BASE_URL}/api/combat-maps/${game.map_preview_image_path}/preview-image/`
    : null;
  const lostFor     = game.result === 'loss' || game.result === 'forfeit';
  const lostAgainst = game.result === 'win';

  return (
    <div className="kta-game" style={canceled ? { opacity: 0.45 } : undefined}>
      <div className="kta-game__side kta-game__side--a">
        <span className={`kta-game__alive ${lostFor ? 'kta-loss' : 'kta-win'}`}>
          {game.survival_reported ? game.alive_for : ''}
        </span>
        <CompBox picks={game.picks_for} dead={game.dead_for} lost={lostFor} />
      </div>

      <div className="kta-game__actions">
        <span className="kta-small kta-lilac uppercase font-bold">{t('game', { n: game.game_number })}</span>
        {mapUrl && (
          <a href={mapUrl} target="_blank" rel="noreferrer" title={t('map', { n: game.map_number ?? '' })}>
            <img className="kta-game__map" src={mapUrl} alt={t('map', { n: game.map_number ?? '' })} loading="lazy" />
          </a>
        )}
        {!mapUrl && game.map_number != null && <span>{t('map', { n: game.map_number })}</span>}
        {canceled && <span className="kta-small kta-muted">{t('notPlayed')}</span>}
      </div>

      <div className="kta-game__side kta-game__side--b">
        <span className={`kta-game__alive ${lostAgainst ? 'kta-loss' : 'kta-win'}`}>
          {game.survival_reported ? game.alive_against : ''}
        </span>
        <CompBox picks={game.picks_against} dead={game.dead_against} lost={lostAgainst} />
      </div>
    </div>
  );
}

interface MatchCardProps {
  match:           KtaMatch;
  teamName:        string;
  teamLogoUrl:     string | null;
  showTournament?: boolean;   // head-to-head lists mix tournaments without headings
}

export function MatchCard({ match, teamName, teamLogoUrl, showTournament = false }: MatchCardProps) {
  const teamPath = useTeamPath();
  const t = useKtaT();
  const [open, setOpen] = useState(false);
  const opponentResult =
    match.result === 'win' ? 'loss' : match.result === 'loss' || match.result === 'forfeit' ? 'win' : match.result;
  const isBye = match.record_kind === 'win_by_bye';

  return (
    <div className="kta-match">
      <div className="kta-match__head" onClick={() => setOpen((o) => !o)} role="button" aria-expanded={open}>
        <div className="kta-match__round" title={match.round_label ?? undefined}>{shortRound(match.round_label)}</div>

        <div className="kta-match__side kta-match__side--a">
          <span className="kta-match__name">{teamName}</span>
          {teamLogoUrl
            ? <img className="kta-match__logo" src={teamLogoUrl} alt="" loading="lazy" />
            : <span className="kta-match__logo kta-match__logo--empty" />}
          <div className={`kta-score ${scoreTone(match.result)}`}><span>{match.score_for ?? '-'}</span></div>
        </div>

        <div className="kta-vs">VS</div>

        <div className="kta-match__side kta-match__side--b">
          <div className={`kta-score ${scoreTone(opponentResult)}`}><span>{match.score_against ?? '-'}</span></div>
          {match.opponent_logo_url
            ? <img className="kta-match__logo" src={match.opponent_logo_url} alt="" loading="lazy" />
            : <span className="kta-match__logo kta-match__logo--empty" />}
          <span className="kta-match__name">
            {isBye || match.opponent_id == null
              ? t('bye')
              : (
                <Link to={teamPath(match.opponent_id)} onClick={(e) => e.stopPropagation()}>
                  {match.opponent_name}
                </Link>
              )}
          </span>
        </div>

        <div className={`kta-match__chevron ${open ? 'kta-match__chevron--open' : ''}`} title={t('showGames')}>▶</div>
      </div>

      <div className="kta-match__meta">
        <span className={`kta-kind kta-kind--${KIND_TONE[match.record_kind]}`}>
          {t(`kind_${match.record_kind}` as KtaKey)}
        </span>
        <span className="kta-muted truncate">
          {showTournament ? `${match.tournament_name} · ` : ''}{match.phase_name} · {match.round_label}{match.best_of && match.best_of > 1 ? ` · Bo${match.best_of}` : ''}
        </span>
        <span className="kta-muted whitespace-nowrap">{formatWhen(match.scheduled_at)}</span>
      </div>

      {open && match.games.map((g) => <GameRow key={g.game_number} game={g} />)}
    </div>
  );
}

export default MatchCard;
