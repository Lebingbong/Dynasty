import { prisma } from '../db';

export async function UpperTicker() {
  const leagueState = await prisma.leagueState.findFirst();
  const season = leagueState?.season ?? 2026;
  const currentDay = leagueState?.currentDay ?? 1;

  // Fetch games for the previous day (if Day > 1) or current day
  const displayDay = currentDay > 1 ? currentDay - 1 : currentDay;

  const tickerGames = await prisma.game.findMany({
    where: {
      season,
      day: displayDay,
    },
    include: {
      homeTeam: true,
      awayTeam: true,
    },
  });

  return (
    <div style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #334155', padding: '0.75rem 1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflowX: 'auto' }}>
        <span style={{ backgroundColor: '#334155', color: '#f8fafc', fontSize: '0.75rem', fontWeight: 'bold', padding: '0.2rem 0.5rem', borderRadius: '4px', whiteSpace: 'nowrap' }}>
          DAY {displayDay} {currentDay > 1 ? 'RESULTS' : 'SCHEDULE'}
        </span>

        {tickerGames.length === 0 ? (
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>No games scheduled for Day {displayDay}</span>
        ) : (
          tickerGames.map((game) => (
            <div
              key={game.id}
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '6px',
                padding: '0.4rem 0.8rem',
                minWidth: '140px',
                fontSize: '0.8rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.2rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f8fafc' }}>
                <span>{game.awayTeam.abbreviation ?? game.awayTeam.name.slice(0, 3)}</span>
                <strong>{game.isPlayed ? game.awayScore : '-'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f8fafc' }}>
                <span>{game.homeTeam.abbreviation ?? game.homeTeam.name.slice(0, 3)}</span>
                <strong>{game.isPlayed ? game.homeScore : '-'}</strong>
              </div>
              <span style={{ fontSize: '0.65rem', color: game.isPlayed ? '#4ade80' : '#64748b', textAlign: 'right' }}>
                {game.isPlayed ? 'FINAL' : 'UPCOMING'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}