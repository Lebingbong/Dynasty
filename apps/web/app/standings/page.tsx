import { prisma } from '../../db';
import { getLeagueStandings, TeamStanding } from '../../lib/standings';

export const dynamic = 'force-dynamic';

export default async function StandingsPage() {
  const leagueState = await prisma.leagueState.findFirst();
  const currentSeason = leagueState?.season ?? 2026;

  // Fetch calculated standings directly from lib/standing.ts
  const { eastern, western } = await getLeagueStandings(currentSeason);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', margin: 0 }}>📊 {currentSeason} NBA Standings</h1>
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem', fontSize: '0.8rem', color: '#94a3b8' }}>
          <span>🔵 1–6 Playoffs</span>
          <span style={{ color: '#facc15' }}>🟡 7–10 Play-In Tournament</span>
          <span style={{ color: '#f87171' }}>🔴 13–15 Bottom Seeds</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '2rem' }}>
        <ConferenceTable title="Eastern Conference" teams={eastern} />
        <ConferenceTable title="Western Conference" teams={western} />
      </div>
    </div>
  );
}

function ConferenceTable({ title, teams }: { title: string; teams: TeamStanding[] }) {
  return (
    <div style={{ backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155', overflow: 'hidden' }}>
      <div style={{ backgroundColor: '#0f172a', padding: '0.75rem 1rem', borderBottom: '1px solid #334155', fontWeight: 'bold' }}>
        {title} ({teams.length} Teams)
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
        <thead>
          <tr style={{ color: '#94a3b8', borderBottom: '1px solid #334155', backgroundColor: '#131d31' }}>
            <th style={{ padding: '0.6rem 0.8rem' }}>#</th>
            <th style={{ padding: '0.6rem 0.8rem' }}>Team</th>
            <th style={{ padding: '0.6rem 0.4rem', textAlign: 'center' }}>W</th>
            <th style={{ padding: '0.6rem 0.4rem', textAlign: 'center' }}>L</th>
            <th style={{ padding: '0.6rem 0.6rem', textAlign: 'right' }}>PCT</th>
            <th style={{ padding: '0.6rem 0.6rem', textAlign: 'right' }}>GB</th>
            <th style={{ padding: '0.6rem 0.8rem', textAlign: 'center' }}>HOME</th>
            <th style={{ padding: '0.6rem 0.8rem', textAlign: 'center' }}>AWAY</th>
          </tr>
        </thead>
        <tbody>
          {teams.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ padding: '1rem', textAlign: 'center', color: '#64748b' }}>
                No teams found in this conference.
              </td>
            </tr>
          ) : (
            teams.map((team) => {
              const seed = team.seed;

              // Visual styling logic per seed tier
              let rowBackground = 'transparent';
              let rankColor = '#64748b';

              if (seed <= 6) {
                // Top 6 Playoff spots
                rowBackground = 'rgba(56, 189, 248, 0.04)';
                rankColor = '#38bdf8';
              } else if (seed >= 7 && seed <= 10) {
                // Play-In Spots (Light Yellowish low opacity)
                rowBackground = 'rgba(234, 179, 8, 0.12)';
                rankColor = '#facc15';
              } else if (seed >= 13) {
                // Bottom Seeds (Low opacity Red)
                rowBackground = 'rgba(239, 68, 68, 0.12)';
                rankColor = '#f87171';
              }

              return (
                <tr
                  key={team.teamId}
                  style={{
                    borderBottom: '1px solid #334155',
                    backgroundColor: rowBackground,
                  }}
                >
                  <td style={{ padding: '0.6rem 0.8rem', fontWeight: 'bold', color: rankColor }}>
                    {seed}
                  </td>
                  <td style={{ padding: '0.6rem 0.8rem', fontWeight: '600' }}>
                    {team.name}
                  </td>
                  <td style={{ padding: '0.6rem 0.4rem', textAlign: 'center', fontWeight: 'bold' }}>{team.wins}</td>
                  <td style={{ padding: '0.6rem 0.4rem', textAlign: 'center', color: '#94a3b8' }}>{team.losses}</td>
                  <td style={{ padding: '0.6rem 0.6rem', textAlign: 'right', fontFamily: 'monospace' }}>
                    {team.winPct.toFixed(3).replace(/^0/, '')}
                  </td>
                  <td style={{ padding: '0.6rem 0.6rem', textAlign: 'right', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {team.gamesBehind === 0 ? '-' : team.gamesBehind}
                  </td>
                  <td style={{ padding: '0.6rem 0.8rem', textAlign: 'center', fontSize: '0.75rem', color: '#64748b' }}>
                    {team.homeRecord}
                  </td>
                  <td style={{ padding: '0.6rem 0.8rem', textAlign: 'center', fontSize: '0.75rem', color: '#64748b' }}>
                    {team.awayRecord}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}