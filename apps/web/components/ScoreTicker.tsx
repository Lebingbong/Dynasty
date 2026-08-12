'use client';

import { useState, useEffect, useRef } from 'react';
import { getTickerData, getGameDetails, GameItem, GameDetails } from '../app/actions/simulation';
import { GameDetailsModal } from './GameDetailsModal';

export function ScoreTicker({ initialDay = 1 }: { initialDay?: number }) {
  const [selectedDay, setSelectedDay] = useState(initialDay);
  const [tickerGames, setTickerGames] = useState<GameItem[]>([]);
  const [currentLeagueDay, setCurrentLeagueDay] = useState(initialDay);
  const [activeGameDetails, setActiveGameDetails] = useState<GameDetails | null>(null);

  const tickerRef = useRef<HTMLDivElement>(null);

  const fetchTicker = async (day: number) => {
    const data = await getTickerData(day);
    setTickerGames(data.games);
    if (data.currentDay) setCurrentLeagueDay(data.currentDay);
  };

  useEffect(() => {
    fetchTicker(selectedDay);
  }, [selectedDay, initialDay]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (tickerRef.current) {
      tickerRef.current.scrollLeft += e.deltaY;
    }
  };

  const handleGameClick = async (game: GameItem) => {
    const details = await getGameDetails(game);
    setActiveGameDetails(details);
  };

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#0a0f1d',
          borderBottom: '1px solid #1e293b',
          height: '52px',
          width: '100%',
          overflow: 'hidden',
        }}
      >
        <style>{`
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          .game-card-hover:hover { border-color: #38bdf8 !important; background-color: #1e293b !important; }
        `}</style>

        {/* LEFT DROPDOWN SELECTOR */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#cc0000',
            color: '#ffffff',
            padding: '0 0.75rem',
            height: '100%',
            fontWeight: '900',
            fontSize: '0.8rem',
            letterSpacing: '0.5px',
            flexShrink: 0,
            zIndex: 10,
          }}
        >
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(Number(e.target.value))}
            style={{
              backgroundColor: 'transparent',
              color: '#ffffff',
              border: 'none',
              fontWeight: '900',
              fontSize: '0.8rem',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {Array.from({ length: 82 }, (_, i) => i + 1).map((dayNum) => (
              <option key={dayNum} value={dayNum} style={{ backgroundColor: '#0f172a', color: '#fff' }}>
                DAY {dayNum} {dayNum === currentLeagueDay ? '(TODAY)' : ''}
              </option>
            ))}
          </select>
          <span style={{ marginLeft: '0.25rem', opacity: 0.8, fontSize: '0.75rem' }}>SCORES</span>
        </div>

        {/* HORIZONTAL TICKER */}
        <div
          ref={tickerRef}
          onWheel={handleWheel}
          className="no-scrollbar"
          style={{
            display: 'flex',
            alignItems: 'center',
            overflowX: 'auto',
            gap: '0.5rem',
            padding: '0 1rem',
            height: '100%',
            width: '100%',
            whiteSpace: 'nowrap',
          }}
        >
          {tickerGames.length === 0 ? (
            <span style={{ color: '#64748b', fontSize: '0.8rem' }}>No games scheduled for Day {selectedDay}.</span>
          ) : (
            tickerGames.map((game) => (
              <div
                key={game.id}
                onClick={() => handleGameClick(game)}
                className="game-card-hover"
                style={{
                  display: 'inline-flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  backgroundColor: '#131d31',
                  border: '1px solid #1e293b',
                  borderRadius: '4px',
                  padding: '0.3rem 0.6rem',
                  minWidth: '135px',
                  height: '40px',
                  flexShrink: 0,
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {/* STATUS / TIME */}
                <div style={{ fontSize: '0.65rem', color: game.isPlayed ? '#ef4444' : '#38bdf8', fontWeight: 'bold', marginBottom: '0.1rem' }}>
                  {game.isPlayed ? 'FINAL' : game.time}
                </div>

                {/* AWAY */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 'bold', color: '#f8fafc', marginRight: '0.3rem' }}>{game.awayTeam}</span>
                    <span style={{ fontSize: '0.65rem', color: '#64748b' }}>{game.awayRecord}</span>
                  </div>
                  <span style={{ fontWeight: 'bold', color: game.isPlayed ? '#ffffff' : '#64748b' }}>
                    {game.isPlayed ? game.awayScore : '-'}
                  </span>
                </div>

                {/* HOME */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 'bold', color: '#f8fafc', marginRight: '0.3rem' }}>{game.homeTeam}</span>
                    <span style={{ fontSize: '0.65rem', color: '#64748b' }}>{game.homeRecord}</span>
                  </div>
                  <span style={{ fontWeight: 'bold', color: game.isPlayed ? '#ffffff' : '#64748b' }}>
                    {game.isPlayed ? game.homeScore : '-'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* GAME DETAILS MODAL */}
      {activeGameDetails && (
        <GameDetailsModal
          details={activeGameDetails}
          onClose={() => setActiveGameDetails(null)}
        />
      )}
    </>
  );
}