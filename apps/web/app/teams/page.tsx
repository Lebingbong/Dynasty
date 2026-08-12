import Link from 'next/link';
import { prisma } from '../../db';

export default async function TeamsPage() {
  const teams = await prisma.team.findMany({
    include: { players: true },
    orderBy: { city: 'asc' },
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', margin: 0, color: '#f8fafc', fontWeight: '800' }}>
            🏀 NBA Franchises
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
            Select a team to view their active roster and player ratings.
          </p>
        </div>
        <span style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: 'bold', backgroundColor: '#1e293b', padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #334155' }}>
          30 Teams Loaded
        </span>
      </div>

      {/* TEAMS GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1.25rem' }}>
        {teams.map((team) => (
          <Link 
            key={team.id} 
            href={`/teams/${team.id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div 
              style={{
                padding: '1.25rem',
                backgroundColor: '#1e293b',
                borderRadius: '10px',
                border: '1px solid #334155',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#f8fafc' }}>{team.city} {team.name}</h3>
                <span style={{ backgroundColor: '#0f172a', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', color: '#38bdf8', border: '1px solid #334155' }}>
                  {team.abbreviation}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.75rem' }}>
                <div>Market: <strong style={{ color: '#e2e8f0' }}>{team.marketSize}</strong></div>
                <div>Prestige: <strong style={{ color: '#e2e8f0' }}>{team.fanPrestige}</strong></div>
              </div>

              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Active Roster</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#4ade80' }}>{team.players.length} Players →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}