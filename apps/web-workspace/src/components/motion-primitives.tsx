'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

/**
 * Fixed 2px scroll progress hairline at the top of the viewport.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });
  const [hasMounted, setHasMounted] = useState(false);
  const rawReducedMotion = useReducedMotion();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted || rawReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#7042F5] via-[#A78BFA] to-[#7042F5]"
      style={{ scaleX }}
    />
  );
}

/**
 * Scroll-linked fade-in and fade-out wrapper.
 * Smoothly fades in as it enters the viewport and gently fades out as it exits.
 */
export function ScrollFadeBand({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const rawReducedMotion = useReducedMotion();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.16, 0.84, 1], [0.15, 1, 1, 0.2]);
  const y = useTransform(scrollYProgress, [0, 0.16, 0.84, 1], [28, 0, 0, -20]);

  const shouldAnimate = hasMounted && !rawReducedMotion;

  return (
    <motion.div
      ref={ref}
      style={shouldAnimate ? { opacity, y } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked word-by-word upward text reveal for editorial headings.
 */
export function MaskedTextReveal({
  text,
  className = '',
  highlightWords = [],
}: {
  text: string;
  className?: string;
  highlightWords?: string[];
}) {
  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] gap-y-[0.06em] ${className}`}>
      {words.map((word, idx) => {
        const clean = word.replace(/[.,—–:;!?]/g, '').toLowerCase();
        const isHighlighted = highlightSet.has(clean);
        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
            <motion.span
              initial={{ y: '105%', opacity: 0 }}
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.48,
                delay: Math.min(idx * 0.035, 0.42),
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`inline-block ${
                isHighlighted
                  ? 'bg-gradient-to-r from-[#7042F5] to-[#9333EA] bg-clip-text text-transparent'
                  : ''
              }`}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Animated number counter that counts up when scrolled into view or when value changes.
 */
export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  duration = 1.0,
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(value);
  const prevValueRef = useRef(0);
  const hasAnimatedInitial = useRef(false);

  useEffect(() => {
    if (!isInView) return;
    const from = hasAnimatedInitial.current ? prevValueRef.current : 0;
    hasAnimatedInitial.current = true;
    prevValueRef.current = value;

    const controls = animate(from, value, {
      duration: from === 0 ? duration : 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });

    return () => controls.stop();
  }, [isInView, value, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * Smooth page-to-page route transition shell.
 * Keeps initial SSR mount deterministic (no hydration mismatch) and animates subsequent navigations.
 */
export function PageTransitionShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [hasMounted, setHasMounted] = useState(false);
  const rawReducedMotion = useReducedMotion();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const shouldAnimate = hasMounted && !rawReducedMotion;

  return (
    <motion.div
      key={pathname}
      initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
