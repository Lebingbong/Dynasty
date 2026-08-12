import Link from 'next/link';
import { SimulateButton } from './SimulateButton';
import NavLink from './NavLink';
import { ScoreTicker } from '../components/ScoreTicker';
import { prisma } from '../db';

export const metadata = {
  title: 'Hoops GM - Basketball Dynasty',
  description: 'Manage your franchise to dynasty status.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 1. Get current league state (or default to Day 1, Season 2026)
  let state = await prisma.leagueState.findFirst();
  if (!state) {
    state = await prisma.leagueState.create({ data: { currentDay: 1, season: 2026 } });
  }

  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, backgroundColor: '#0b0f19', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        
        {/* INTERACTIVE ESPN TICKER BAR */}
        <ScoreTicker initialDay={state.currentDay} />

        {/* MAIN BODY */}
        <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
          <aside style={{ width: '240px', backgroundColor: '#1e293b', padding: '1.5rem', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '1.5rem', flexShrink: 0 }}>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 'bold', margin: 0, color: '#38bdf8' }}>🏀 HOOPS GM</h1>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{state.season} Franchise Mode</span>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <NavLink href="/">🌐 NBA.com Hub</NavLink>
              <NavLink href="/journalist">🎙️ Journalist Studio</NavLink>
              <NavLink href="/teams">🏀 Teams & League</NavLink>
              <NavLink href="/standings">📊 Standings</NavLink>
              <a href="#" style={{ padding: '0.75rem 1rem', color: '#64748b', cursor: 'not-allowed' }}>📋 Free Agency (Soon)</a>
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #334155' }}>
              <SimulateButton />
            </div>
          </aside>

          <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}