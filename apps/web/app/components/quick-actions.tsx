'use client';

import { useState } from 'react';

type QuickActionsProps = {
  mode: 'reorder' | 'subscription';
  reorderOrderId?: string;
};

type ActionState = {
  type: 'idle' | 'success' | 'error';
  message: string;
};

const initialState: ActionState = { type: 'idle', message: '' };

export function QuickActions({ mode, reorderOrderId }: QuickActionsProps) {
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState<ActionState>(initialState);

  async function handleReorder() {
    if (!reorderOrderId) {
      setState({ type: 'error', message: "Qayta buyurtma uchun avvalgi buyurtma topilmadi." });
      return;
    }

    try {
      setLoading(true);
      setState(initialState);
      const response = await fetch(`http://localhost:4000/api/v1/orders/${reorderOrderId}/reorder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        setState({ type: 'error', message: "Qayta buyurtma yuborilmadi. Qayta urinib ko'ring." });
        return;
      }

      const data = (await response.json()) as { id?: string };
      setState({
        type: 'success',
        message: `Qayta buyurtma yuborildi${data.id ? `: ${data.id}` : ''}`
      });
    } catch {
      setState({ type: 'error', message: "Serverga ulanib bo'lmadi. API ishlayotganini tekshiring." });
    } finally {
      setLoading(false);
    }
  }

  async function handleSubscription() {
    try {
      setLoading(true);
      setState(initialState);
      const response = await fetch('http://localhost:4000/api/v1/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          petType: 'cat',
          interval: '1_month',
          paymentMethod: 'click'
        })
      });

      if (!response.ok) {
        setState({ type: 'error', message: "Obuna yoqilmadi. Qayta urinib ko'ring." });
        return;
      }

      const data = (await response.json()) as { id?: string };
      setState({
        type: 'success',
        message: `Obuna yoqildi${data.id ? `: ${data.id}` : ''}`
      });
    } catch {
      setState({ type: 'error', message: "Serverga ulanib bo'lmadi. API ishlayotganini tekshiring." });
    } finally {
      setLoading(false);
    }
  }

  if (mode === 'reorder') {
    return (
      <div className="mt-4 space-y-3">
        <button
          type="button"
          onClick={handleReorder}
          disabled={loading}
          className="w-full rounded-xl bg-[#7be495] px-4 py-3 text-sm font-semibold text-[#0d1320] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? 'Yuborilmoqda...' : 'Qayta buyurtma berish'}
        </button>
        {state.message ? (
          <p className={`text-sm ${state.type === 'success' ? 'text-[#7be495]' : 'text-[#ff8a8a]'}`}>{state.message}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <button
        type="button"
        onClick={handleSubscription}
        disabled={loading}
        className="w-full rounded-xl border border-[#7be495]/60 px-4 py-3 text-sm font-semibold text-[#7be495] transition hover:bg-[#7be495]/10 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? 'Yoqilmoqda...' : 'Obunani yoqish (1 oy)'}
      </button>
      {state.message ? (
        <p className={`text-sm ${state.type === 'success' ? 'text-[#7be495]' : 'text-[#ff8a8a]'}`}>
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
