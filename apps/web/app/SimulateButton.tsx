'use client';

import { useTransition } from 'react';
import { simulateCurrentDay } from '../app/actions/simulation';

export function SimulateButton() {
  const [isPending, startTransition] = useTransition();

  const handleSimulate = () => {
    startTransition(async () => {
      await simulateCurrentDay();
    });
  };

  return (
    <button
      onClick={handleSimulate}
      disabled={isPending}
      style={{
        backgroundColor: '#2563eb',
        color: '#ffffff',
        padding: '0.6rem 1rem',
        borderRadius: '6px',
        border: 'none',
        fontWeight: 'bold',
        fontSize: '0.85rem',
        cursor: isPending ? 'not-allowed' : 'pointer',
        opacity: isPending ? 0.6 : 1,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
      }}
    >
      {isPending ? 'Simulating Games...' : '⏩ Simulate Day'}
    </button>
  );
}