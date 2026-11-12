import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const useGsapReveal = (deps = []) => {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const ctx = gsap.context(() => {
      const hero = root.querySelectorAll('[data-animate="hero"]');
      const cards = root.querySelectorAll('[data-animate="card"]');
      const items = root.querySelectorAll('[data-animate="item"]');

      const play = (targets, vars, delay = 0) => {
        if (!targets.length) return;
        gsap.fromTo(
          targets,
          { autoAlpha: 0, ...vars.from },
          {
            autoAlpha: 1,
            ...vars.to,
            duration: vars.duration,
            ease: vars.ease,
            stagger: vars.stagger,
            delay,
            clearProps: 'transform',
            overwrite: 'auto',
          }
        );
      };

      play(
        hero,
        {
          from: { y: 28, scale: 0.985 },
          to: { y: 0, scale: 1 },
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.06,
        },
        0
      );

      play(
        cards,
        {
          from: { y: 22 },
          to: { y: 0 },
          duration: 0.5,
          ease: 'power2.out',
          stagger: 0.06,
        },
        0.1
      );

      play(
        items,
        {
          from: { x: -10 },
          to: { x: 0 },
          duration: 0.35,
          ease: 'power2.out',
          stagger: 0.04,
        },
        0.16
      );
    }, root);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return rootRef;
};
