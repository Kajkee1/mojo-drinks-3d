'use client';

import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { FLAVOR_LIST, type FlavorId } from '@/lib/mojoData';

interface PackModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCounts: Record<FlavorId, number>;
}

const TARGET_PACK_SIZE = 12;

function normalizeToTwelve(
  source: Record<FlavorId, number>
): Record<FlavorId, number> {
  const result: Record<FlavorId, number> = { ...source };
  const ids: FlavorId[] = [
    'mint-lime',
    'pineapple-twist',
    'aloe-lychee',
    'mango-peach',
  ];

  let total = ids.reduce((sum, id) => sum + result[id], 0);
  if (total === 0) {
    return {
      'mint-lime': 3,
      'pineapple-twist': 3,
      'aloe-lychee': 3,
      'mango-peach': 3,
    };
  }

  let cursor = 0;
  while (total < TARGET_PACK_SIZE) {
    result[ids[cursor % ids.length]] += 1;
    total += 1;
    cursor += 1;
  }
  while (total > TARGET_PACK_SIZE) {
    const id = ids[cursor % ids.length];
    if (result[id] > 0) {
      result[id] -= 1;
      total -= 1;
    }
    cursor += 1;
  }

  return result;
}

export default function PackModal({
  isOpen,
  onClose,
  initialCounts,
}: PackModalProps) {
  const [packCounts, setPackCounts] = useState<Record<FlavorId, number>>(() =>
    normalizeToTwelve(initialCounts)
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPackCounts(normalizeToTwelve(initialCounts));
      setSubmitted(false);
    }
  }, [isOpen, initialCounts]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCans = Object.values(packCounts).reduce((a, b) => a + b, 0);

  const adjustFlavor = (id: FlavorId, delta: number) => {
    setPackCounts((prev) => {
      const currentTotal = Object.values(prev).reduce((a, b) => a + b, 0);
      const nextVal = prev[id] + delta;
      if (nextVal < 0) return prev;
      if (delta > 0 && currentTotal >= TARGET_PACK_SIZE) return prev;
      return { ...prev, [id]: nextVal };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalCans !== TARGET_PACK_SIZE) return;
    const num = Math.floor(1000 + Math.random() * 9000);
    setOrderId(`MOJO-${num}`);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pack-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-black/[0.08] bg-[#FAF8F4] p-6 sm:p-8 text-[#18181B] shadow-[0_32px_90px_rgba(0,0,0,0.22)]"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pack builder"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] text-[#18181B]/70 transition-colors hover:bg-black/[0.1] hover:text-[#18181B]"
        >
          <X className="h-4 w-4" />
        </button>

        {!submitted ? (
          <>
            <div className="pr-10">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#18181B]/50">
                Variety Crate · 12 × 330 ml
              </p>
              <h2
                id="pack-modal-title"
                className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.03em]"
              >
                Build your 12-Pack
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#18181B]/65">
                Mix and match any combination of four flavors crafted in
                Ukraine.
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              {FLAVOR_LIST.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-8 w-8 shrink-0 rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${f.canBase} 45%, ${f.canBlob} 100%)`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {f.name}
                      </div>
                      <div className="text-xs text-[#18181B]/55">
                        {f.juicePct} real juice · {f.kcal} kcal
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustFlavor(f.id, -1)}
                      disabled={packCounts[f.id] === 0}
                      aria-label={`Remove one ${f.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.1] bg-[#FAF8F4] text-[#18181B] transition-colors hover:bg-[#18181B] hover:text-white disabled:opacity-30"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">
                      {packCounts[f.id]}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustFlavor(f.id, 1)}
                      disabled={totalCans >= TARGET_PACK_SIZE}
                      aria-label={`Add one ${f.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.1] bg-[#FAF8F4] text-[#18181B] transition-colors hover:bg-[#18181B] hover:text-white disabled:opacity-30"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#EFECE4] px-5 py-4">
              <div>
                <div className="text-sm font-semibold">
                  {totalCans} of {TARGET_PACK_SIZE} cans selected
                </div>
                <div className="text-xs text-[#18181B]/60">
                  Complimentary climate-neutral delivery
                </div>
              </div>
              <div className="text-2xl font-bold tracking-[-0.02em]">
                $28
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="pack-name"
                    className="mb-1 block text-xs font-medium text-[#18181B]/70"
                  >
                    Full name
                  </label>
                  <input
                    id="pack-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sasha Kovalenko"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-sm focus:border-[#18181B] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pack-email"
                    className="mb-1 block text-xs font-medium text-[#18181B]/70"
                  >
                    Email address
                  </label>
                  <input
                    id="pack-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sasha@studio.ua"
                    className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-sm focus:border-[#18181B] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={totalCans !== TARGET_PACK_SIZE}
                className="w-full rounded-full bg-[#18181B] py-3.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#18181B]/85 disabled:opacity-40"
              >
                {totalCans === TARGET_PACK_SIZE
                  ? 'Confirm 12-Pack Order — $28'
                  : `Add ${TARGET_PACK_SIZE - totalCans} more cans to complete pack`}
              </button>
            </form>
          </>
        ) : (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#1BA858]/15 text-[#1BA858]">
              <Check className="h-6 w-6" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1BA858]">
              Order Reserved
            </p>
            <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.03em]">
              Your 12-Pack is on its way.
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#18181B]/65">
              Confirmation sent to{' '}
              <span className="font-medium text-[#18181B]">{email}</span> for{' '}
              <span className="font-medium text-[#18181B]">{name}</span>.
            </p>

            <div className="my-6 rounded-2xl border border-black/[0.06] bg-white p-4 text-left text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-[#18181B]/55">Reference</span>
                <span className="font-semibold">{orderId}</span>
              </div>
              {FLAVOR_LIST.filter((f) => packCounts[f.id] > 0).map((f) => (
                <div key={f.id} className="flex justify-between">
                  <span className="text-[#18181B]/75">{f.name}</span>
                  <span className="font-medium">× {packCounts[f.id]}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-black/[0.06] pt-2.5 font-semibold">
                <span>Total (12 × 330 ml)</span>
                <span>$28.00</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-[#18181B] py-3 text-sm font-medium text-white transition-colors hover:bg-[#18181B]/85"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
