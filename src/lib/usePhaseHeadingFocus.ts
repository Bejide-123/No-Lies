import { useEffect, useRef } from 'react';

export function usePhaseHeadingFocus() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return headingRef;
}
