'use client';

import { useTransition } from 'react';
import { resetSeasonTo2026 } from '../app/actions/seasons'; // Adjust relative path if needed

export function ResetButton() {
  const [isPending, startTransition] = useTransition();

  const handleReset = () => {
    if (confirm('Are you sure you want to reset back to Season 2026, Day 1? This will wipe all current test game history.')) {
      startTransition(async () => {
        await resetSeasonTo2026();
      });
    }
  };

  return (
    <button
      onClick={handleReset}
      disabled={isPending}
      style={{
        backgroundColor: '#dc2626',
        color: '#ffffff',
        padding: '0.4rem 0.8rem',
        borderRadius: '6px',
        border: 'none',
        fontWeight: 'bold',
        fontSize: '0.8rem',
        cursor: isPending ? 'not-allowed' : 'pointer',
        opacity: isPending ? 0.6 : 1,
      }}
    >
      {isPending ? 'Resetting...' : '⚠️ Reset 2026'}
    </button>
  );
}