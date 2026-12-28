let observer;

// A React 19 callback ref. Off-screen content stays visible without this enhancement.
export function revealOnce(node) {
  if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  observer ??= new IntersectionObserver((entries, source) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      source.unobserve(entry.target);
      entry.target.classList.add('in-view');
    }
  });
  observer.observe(node);
  return () => observer.unobserve(node);
}
