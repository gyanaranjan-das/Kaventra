'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/content/site';

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [hasMounted, setHasMounted] = useState(false);
  const rawReducedMotion = useReducedMotion();
  useEffect(() => {
    setHasMounted(true);
  }, []);
  const shouldReduceMotion = hasMounted && Boolean(rawReducedMotion);

  return (
    <div className="divide-y divide-[#E6E8EF] rounded-2xl border border-[#E6E8EF] bg-white">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition hover:bg-[#FCFBFA]"
            >
              <span className="text-sm font-semibold text-[#17192B] sm:text-base">{item.q}</span>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }}
                className="shrink-0 text-[#667085]"
              >
                <ChevronDown className="h-4 w-4" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={shouldReduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { height: 0, opacity: 0 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-5 text-sm leading-relaxed text-[#667085]">{item.a}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
