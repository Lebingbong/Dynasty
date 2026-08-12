'use client';

import { useState } from 'react';
import { GameDetails } from '../app/actions/simulation';

export function GameDetailsModal({
  details,
  onClose,
}: {
  details: GameDetails;
  onClose: () => void;
}) {
  const { game, quarters, awayTeamStats, homeTeamStats, awayPlayers, homePlayers, matchupStarPlayers } = details;
  const [activeTab, setActiveTab] = useState<'away' | 'home'>('away');

  const awayWon = game.isPlayed && (game.awayScore ?? 0) > (game.homeScore ?? 0);
  const homeWon = game.isPlayed && (game.homeScore ?? 0) > (game.awayScore ?? 0);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(2, 6, 23, 0.85)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#0f172a',
          border: '1px solid #334155',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
          color: '#f8fafc',
          padding: '1.5rem',
        }}
      >
        {/* HEADER BAR */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#38bdf8', letterSpacing: '1px' }}>
            {game.isPlayed ? 'FINAL BOX SCORE' : `MATCHUP PREVIEW • ${game.time}`}
          </span>
          <button
            onClick={onClose}
            style={{
              backgroundColor: '#1e293b',
              color: '#94a3b8',
              border: 'none',
              borderRadius: '50%',
              width: '28px',
              height: '28px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            ✕
          </button>
        </div>

        {/* TEAM HEAD-TO-HEAD DISPLAY */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#131d31',
            padding: '1.25rem',
            borderRadius: '8px',
            border: '1px solid #1e293b',
            marginBottom: '1.5rem',
          }}
        >
          {/* Away Team */}
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '900', color: awayWon ? '#38bdf8' : '#f8fafc' }}>
              {game.awayTeam}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{game.awayRecord}</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.25rem' }}>
              {game.isPlayed ? game.awayScore : '-'}
            </div>
          </div>

          <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 'bold' }}>VS</div>

          {/* Home Team */}
          <div style={{ textAlign: 'center', flex: 1 }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '900', color: homeWon ? '#38bdf8' : '#f8fafc' }}>
              {game.homeTeam}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{game.homeRecord}</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.25rem' }}>
              {game.isPlayed ? game.homeScore : '-'}
            </div>
          </div>
        </div>

        {/* UNPLAYED GAME VIEW: PLAYERS TO LOOK OUT FOR */}
        {!game.isPlayed && matchupStarPlayers && (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '1rem', textAlign: 'center' }}>
              🔥 Players to Look Out For
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {/* Away Star */}
              <div style={{ backgroundColor: '#1e293b', padding: '1rem', borderRadius: '8px', border: '1px solid #334155' }}>
                <div style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 'bold' }}>{game.awayTeam} STAR</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: '0.2rem 0' }}>
                  {matchupStarPlayers.awayStar.name} <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>({matchupStarPlayers.awayStar.pos})</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '0.5rem', display: 'flex', gap: '0.75rem' }}>
                  <span><b>{matchupStarPlayers.awayStar.ppg}</b> PPG</span>
                  <span><b>{matchupStarPlayers.awayStar.rpg}</b> RPG</span>
                  <span><b>{matchupStarPlayers.awayStar.apg}</b> APG</span>
                </div>
              </div>

              {/* Home Star */}
              <div style={{ backgroundColor: '#1e293b', padding: '1rem', borderRadius: '8px', border: '1px solid #334155' }}>
                <div style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 'bold' }}>{game.homeTeam} STAR</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: '0.2rem 0' }}>
                  {matchupStarPlayers.homeStar.name} <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>({matchupStarPlayers.homeStar.pos})</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '0.5rem', display: 'flex', gap: '0.75rem' }}>
                  <span><b>{matchupStarPlayers.homeStar.ppg}</b> PPG</span>
                  <span><b>{matchupStarPlayers.homeStar.rpg}</b> RPG</span>
                  <span><b>{matchupStarPlayers.homeStar.apg}</b> APG</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FINISHED GAME VIEW: QUARTER BREAKDOWN & PLAYER BOX SCORE */}
        {game.isPlayed && quarters && (
          <>
            {/* QUARTER BREAKDOWN TABLE */}
            <h4 style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem' }}>QUARTER SCORES</h4>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: '0.8rem', marginBottom: '1.5rem', backgroundColor: '#131d31', borderRadius: '6px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1e293b', color: '#64748b' }}>
                  <th style={{ padding: '0.5rem', textAlign: 'left' }}>TEAM</th>
                  {quarters.labels.map((q) => (
                    <th key={q} style={{ padding: '0.5rem' }}>{q}</th>
                  ))}
                  <th style={{ padding: '0.5rem', color: '#f8fafc' }}>T</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #1e293b' }}>
                  <td style={{ padding: '0.5rem', textAlign: 'left', fontWeight: 'bold' }}>{game.awayTeam}</td>
                  {quarters.away.map((score, idx) => (
                    <td key={idx} style={{ padding: '0.5rem' }}>{score}</td>
                  ))}
                  <td style={{ padding: '0.5rem', fontWeight: 'bold', color: awayWon ? '#38bdf8' : '#f8fafc' }}>{game.awayScore}</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.5rem', textAlign: 'left', fontWeight: 'bold' }}>{game.homeTeam}</td>
                  {quarters.home.map((score, idx) => (
                    <td key={idx} style={{ padding: '0.5rem' }}>{score}</td>
                  ))}
                  <td style={{ padding: '0.5rem', fontWeight: 'bold', color: homeWon ? '#38bdf8' : '#f8fafc' }}>{game.homeScore}</td>
                </tr>
              </tbody>
            </table>

            {/* TEAM STATS COMPARISON */}
            {awayTeamStats && homeTeamStats && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', textAlign: 'center', fontSize: '0.75rem', backgroundColor: '#131d31', padding: '0.75rem', borderRadius: '6px', marginBottom: '1.5rem' }}>
                <div><b>{awayTeamStats.fgPct}</b> FG%</div>
                <div style={{ color: '#64748b' }}>FIELD GOALS</div>
                <div><b>{homeTeamStats.fgPct}</b> FG%</div>
                <div><b>{awayTeamStats.rebounds}</b> REB</div>
                <div style={{ color: '#64748b' }}>REBOUNDS</div>
                <div><b>{homeTeamStats.rebounds}</b> REB</div>
                <div><b>{awayTeamStats.assists}</b> AST</div>
                <div style={{ color: '#64748b' }}>ASSISTS</div>
                <div><b>{homeTeamStats.assists}</b> AST</div>
              </div>
            )}

            {/* PLAYER BOX SCORE TABS */}
            <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #1e293b', marginBottom: '0.75rem' }}>
              <button
                onClick={() => setActiveTab('away')}
                style={{
                  backgroundColor: 'transparent',
                  color: activeTab === 'away' ? '#38bdf8' : '#64748b',
                  border: 'none',
                  borderBottom: activeTab === 'away' ? '2px solid #38bdf8' : '2px solid transparent',
                  padding: '0.5rem 1rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                {game.awayTeam} PLAYERS
              </button>
              <button
                onClick={() => setActiveTab('home')}
                style={{
                  backgroundColor: 'transparent',
                  color: activeTab === 'home' ? '#38bdf8' : '#64748b',
                  border: 'none',
                  borderBottom: activeTab === 'home' ? '2px solid #38bdf8' : '2px solid transparent',
                  padding: '0.5rem 1rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                {game.homeTeam} PLAYERS
              </button>
            </div>

            {/* PLAYER STATS TABLE */}
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.75rem' }}>
              <thead>
                <tr style={{ color: '#64748b', borderBottom: '1px solid #1e293b' }}>
                  <th style={{ padding: '0.4rem' }}>PLAYER</th>
                  <th style={{ padding: '0.4rem' }}>POS</th>
                  <th style={{ padding: '0.4rem' }}>PTS</th>
                  <th style={{ padding: '0.4rem' }}>REB</th>
                  <th style={{ padding: '0.4rem' }}>AST</th>
                  <th style={{ padding: '0.4rem' }}>FG</th>
                </tr>
              </thead>
              <tbody>
                {(activeTab === 'away' ? awayPlayers : homePlayers)?.map((p, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #1e293b' }}>
                    <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>{p.name}</td>
                    <td style={{ padding: '0.4rem', color: '#64748b' }}>{p.pos}</td>
                    <td style={{ padding: '0.4rem', fontWeight: 'bold', color: '#f8fafc' }}>{p.pts}</td>
                    <td style={{ padding: '0.4rem' }}>{p.reb}</td>
                    <td style={{ padding: '0.4rem' }}>{p.ast}</td>
                    <td style={{ padding: '0.4rem', color: '#94a3b8' }}>{p.fg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}