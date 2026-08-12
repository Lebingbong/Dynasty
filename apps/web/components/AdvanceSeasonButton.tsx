'use client';

import { useState, useTransition } from 'react';
import { advanceToNextSeason } from '../app/actions/seasons';

export function AdvanceSeasonButton() {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const handleAdvance = () => {
    if (!confirm('Are you sure you want to end the current season and generate next season’s schedule?')) {
      return;
    }

    startTransition(async () => {
      const res = await advanceToNextSeason();
      if (res.success) {
        setMessage(`🎉 Welcome to the ${res.season} Season! (${res.totalGames} games generated)`);
      }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start' }}>
      <button
        onClick={handleAdvance}
        disabled={isPending}
        style={{
          padding: '0.6rem 1.2rem',
          backgroundColor: '#3b82f6',
          color: '#ffffff',
          fontWeight: 'bold',
          border: 'none',
          borderRadius: '8px',
          cursor: isPending ? 'not-allowed' : 'pointer',
          opacity: isPending ? 0.6 : 1,
        }}
      >
        {isPending ? 'Generating New Season...' : '🚀 Start Next Season'}
      </button>

      {message && (
        <span style={{ fontSize: '0.85rem', color: '#4ade80', fontWeight: 'bold' }}>
          {message}
        </span>
      )}
    </div>
  );
}