import { prisma } from '../../../db';
import Link from 'next/link';

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // `id` is a string UUID

  // 1. Fetch Team with players (passing string `id` directly)
  const team = await prisma.team.findUnique({
    where: { id },
    include: { players: true },
  });

  // 2. Fetch Schedule using string `id`
  const schedule = await prisma.game.findMany({
    where: {
      OR: [{ homeTeamId: id }, { awayTeamId: id }],
    },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { day: 'asc' },
  });

  if (!team) {
    return (
      <div style={{ padding: '2rem', color: '#f8fafc' }}>
        <h2>Team not found</h2>
        <Link href="/teams" style={{ color: '#38bdf8' }}>← Back to Teams</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Link href="/teams" style={{ color: '#38bdf8', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 'bold' }}>
        ← Back to All Teams
      </Link>

      {/* TEAM HEADER */}
      <div style={{ backgroundColor: '#1e293b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2rem', color: '#f8fafc' }}>{team.city} {team.name}</h1>
          <p style={{ margin: '0.25rem 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>Market Size: {team.marketSize} | Fan Prestige: {team.fanPrestige}</p>
        </div>
        <span style={{ backgroundColor: '#0f172a', padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '1rem', fontWeight: 'bold', color: '#38bdf8', border: '1px solid #334155' }}>
          {team.abbreviation}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        
        {/* ACTIVE ROSTER */}
        <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.25rem', border: '1px solid #334155' }}>
          <h3 style={{ margin: '0 0 1rem 0', color: '#f8fafc', fontSize: '1.2rem' }}>Active Roster ({team.players.length})</h3>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
                <th style={{ padding: '0.6rem' }}>Name</th>
                <th style={{ padding: '0.6rem' }}>OVR</th>
                <th style={{ padding: '0.6rem' }}>POT</th>
                <th style={{ padding: '0.6rem' }}>Morale</th>
              </tr>
            </thead>
            <tbody>
              {team.players.map((player) => (
                <tr key={player.id} style={{ borderBottom: '1px solid #0f172a' }}>
                  <td style={{ padding: '0.6rem', fontWeight: 'bold', color: '#f8fafc' }}>{player.firstName} {player.lastName}</td>
                  <td style={{ padding: '0.6rem', fontWeight: 'bold', color: '#4ade80' }}>{player.overall}</td>
                  <td style={{ padding: '0.6rem', color: '#fbbf24' }}>{player.potential}</td>
                  <td style={{ padding: '0.6rem', color: '#38bdf8' }}>{player.morale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* TEAM CALENDAR / SCHEDULE */}
        <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.25rem', border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', color: '#f8fafc', fontSize: '1.2rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
            📅 Season Schedule
          </h3>

          {schedule.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>No games scheduled yet. Hit "Simulate Day" to seed schedule!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '500px', overflowY: 'auto' }}>
              {schedule.map((game) => {
                const isHome = game.homeTeamId === id;
                const opponent = isHome ? game.awayTeam : game.homeTeam;
                const teamScore = isHome ? game.homeScore : game.awayScore;
                const oppScore = isHome ? game.awayScore : game.homeScore;
                const won = game.isPlayed && (teamScore ?? 0) > (oppScore ?? 0);

                return (
                  <div key={game.id} style={{ padding: '0.6rem 0.8rem', backgroundColor: '#0f172a', borderRadius: '6px', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                    <div>
                      <span style={{ color: '#64748b', fontWeight: 'bold', marginRight: '0.5rem' }}>Day {game.day}</span>
                      <span style={{ color: '#f8fafc', fontWeight: 'bold' }}>{isHome ? 'vs' : '@'} {opponent.abbreviation}</span>
                    </div>

                    {game.isPlayed ? (
                      <span style={{ fontWeight: 'bold', color: won ? '#4ade80' : '#ef4444' }}>
                        {won ? 'W' : 'L'} {teamScore} - {oppScore}
                      </span>
                    ) : (
                      <span style={{ color: '#38bdf8', fontSize: '0.75rem' }}>Upcoming</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}