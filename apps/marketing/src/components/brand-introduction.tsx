'use client';

import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'kaventra_brand_intro_seen_v1';

interface BrandIntroductionProps {
  forceReplayToken?: number;
  onComplete?: () => void;
}

const ANATOMY_COMPONENTS = [
  { id: 'people', label: 'Team', x: 110, y: 72 },
  { id: 'tasks', label: 'Tasks', x: 260, y: 54 },
  { id: 'milestones', label: 'Milestones', x: 410, y: 72 },
  { id: 'documents', label: 'Documents', x: 110, y: 188 },
  { id: 'workflows', label: 'Workflows', x: 260, y: 206 },
  { id: 'delivery', label: 'Client Delivery', x: 410, y: 188 },
];

export function BrandIntroduction({ forceReplayToken = 0, onComplete }: BrandIntroductionProps) {
  const [visible, setVisible] = useState(false);
  const [scene, setScene] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [fadingOut, setFadingOut] = useState(false);

  const dismiss = () => {
    setFadingOut(true);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    }
    window.setTimeout(() => {
      setVisible(false);
      setFadingOut(false);
      onComplete?.();
    }, 260);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      window.sessionStorage.setItem(SESSION_KEY, '1');
      onComplete?.();
      return;
    }

    const alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === '1';
    if (alreadySeen && forceReplayToken === 0) {
      onComplete?.();
      return;
    }

    setVisible(true);
    setScene(1);
    setFadingOut(false);

    const t2 = window.setTimeout(() => setScene(2), 550);
    const t3 = window.setTimeout(() => setScene(3), 1450);
    const t4 = window.setTimeout(() => setScene(4), 2350);
    const t5 = window.setTimeout(() => setScene(5), 3050);
    const tEnd = window.setTimeout(() => dismiss(), 3750);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
      window.clearTimeout(tEnd);
    };
  }, [forceReplayToken]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="KAVENTRA brand introduction"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF9F6] px-6 transition-opacity duration-300 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={dismiss}
        className="absolute right-6 top-6 rounded-lg border border-[#E7E9F0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#667085] transition hover:text-[#15172A]"
      >
        Skip Intro
      </button>

      <div className="w-full max-w-xl">
        <svg viewBox="0 0 520 260" className="w-full overflow-visible" aria-hidden="true">
          {/* Scene 3: Connector Lines */}
          {scene >= 3 &&
            ANATOMY_COMPONENTS.map((comp) => (
              <line
                key={`line-${comp.id}`}
                x1="260"
                y1="130"
                x2={comp.x}
                y2={comp.y}
                stroke="#D5D9E5"
                strokeWidth="1.25"
                className="animate-draw-stroke"
              />
            ))}

          {/* Scene 4: The Delivery Thread tracing PLAN -> EXECUTE -> REVIEW -> DELIVER */}
          {scene >= 4 && (
            <path
              d="M 70 130 C 145 75, 200 185, 260 130 C 320 75, 380 185, 450 130"
              fill="none"
              stroke="#6D3DF5"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="animate-draw-stroke"
            />
          )}

          {/* Scene 1: Central Project Core */}
          <g className="transition-all duration-500">
            <rect
              x="228"
              y="108"
              width="64"
              height="44"
              rx="10"
              fill="#FFFFFF"
              stroke="#6D3DF5"
              strokeWidth="1.75"
            />
            <text
              x="260"
              y="134"
              textAnchor="middle"
              className="fill-[#15172A] text-[10px] font-semibold tracking-wide"
            >
              PROJECT
            </text>
          </g>

          {/* Scene 2+: Project Anatomy Components */}
          {scene >= 2 &&
            ANATOMY_COMPONENTS.map((comp) => (
              <g key={comp.id} className="animate-fade-in-up">
                <rect
                  x={comp.x - 44}
                  y={comp.y - 16}
                  width="88"
                  height="32"
                  rx="8"
                  fill="#FFFFFF"
                  stroke={scene >= 4 ? '#6D3DF5' : '#E7E9F0'}
                  strokeWidth="1.25"
                />
                <text
                  x={comp.x}
                  y={comp.y + 4}
                  textAnchor="middle"
                  className="fill-[#171A2B] text-[10px] font-medium"
                >
                  {comp.label}
                </text>
              </g>
            ))}
        </svg>

        {/* Scene 4-5: Delivery Thread Stages & Wordmark Reveal */}
        <div className="mt-4 flex items-center justify-center gap-4 font-mono text-[10px] font-semibold tracking-widest text-[#667085]">
          <span className={scene >= 4 ? 'text-[#6D3DF5]' : ''}>PLAN</span>
          <span>&rarr;</span>
          <span className={scene >= 4 ? 'text-[#6D3DF5]' : ''}>EXECUTE</span>
          <span>&rarr;</span>
          <span className={scene >= 4 ? 'text-[#6D3DF5]' : ''}>REVIEW</span>
          <span>&rarr;</span>
          <span className={scene >= 4 ? 'text-[#6D3DF5]' : ''}>DELIVER</span>
        </div>

        <div
          className={`mt-8 flex flex-col items-center text-center transition-all duration-500 ${
            scene >= 5 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
        >
          <img
            src="/kaventra-logo.png"
            alt="KAVENTRA"
            className="mb-2.5 h-10 w-auto object-contain"
          />
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#667085]">
            CONNECTED WORKSPACES. CLEAR DELIVERY.
          </p>
        </div>
      </div>
    </div>
  );
}
