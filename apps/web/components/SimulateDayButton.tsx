'use client';

import { useState, useTransition } from 'react';
import { simulateCurrentDay } from '@/app/actions/simulate';

export function SimulateDayButton({ currentDay }: { currentDay: number }) {
  const [isPending, startTransition] = useTransition();
  const [lastMsg, setLastMsg] = useState<string | null>(null);

  const handleSimulate = () => {
    startTransition(async () => {
      const res = await simulateCurrentDay();
      if (res.success) {
        setLastMsg(`Simulated Day ${res.simulatedDay} (${res.count} games)`);
      }
    });
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <button
        onClick={handleSimulate}
        disabled={isPending}
        style={{
          padding: '0.6rem 1.2rem',
          backgroundColor: '#22c55e',
          color: '#ffffff',
          fontWeight: 'bold',
          border: 'none',
          borderRadius: '8px',
          cursor: isPending ? 'not-allowed' : 'pointer',
          opacity: isPending ? 0.6 : 1,
        }}
      >
        {isPending ? 'Simulating...' : `▶ Simulate Day ${currentDay}`}
      </button>

      {lastMsg && (
        <span style={{ fontSize: '0.8rem', color: '#86efac' }}>
          {lastMsg}
        </span>
      )}
    </div>
  );
}