import { useRef } from 'react';

// Leave vertical scrolling and multi-finger zoom to the browser.
export function usePhotoSwipe(move) {
  const start = useRef(null);
  function clear() {
    start.current = null;
  }
  return {
    onTouchStart(event) {
      const finger = event.touches[0];
      start.current =
        event.touches.length === 1 && !event.target.closest('button, a')
          ? { x: finger.clientX, y: finger.clientY }
          : null;
    },
    onTouchCancel: clear,
    onTouchEnd(event) {
      const origin = start.current;
      clear();
      if (!origin || event.touches.length) return;
      const finger = event.changedTouches[0];
      const dx = finger.clientX - origin.x;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(finger.clientY - origin.y)) {
        move(dx < 0 ? 1 : -1);
      }
    },
  };
}
