const css = `
@keyframes pageFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes blockRise {
  from { opacity: 0; translate: 0 28px; scale: .985; filter: blur(8px); }
  to { opacity: 1; translate: 0 0; scale: 1; filter: blur(0); }
}
.page-enter { animation: pageFade .35s ease-out backwards; }
.page-enter > * > * {
  animation: blockRise .8s cubic-bezier(.16,1,.3,1) backwards;
}
.page-enter > * > :nth-child(2) { animation-delay: 90ms; }
.page-enter > * > :nth-child(3) { animation-delay: 180ms; }
.page-enter > * > :nth-child(4) { animation-delay: 270ms; }
.page-enter > * > :nth-child(5) { animation-delay: 360ms; }
.page-enter > * > :nth-child(n+6) { animation-delay: 440ms; }
@media (prefers-reduced-motion: reduce) {
  .page-enter, .page-enter > * > * { animation: none !important; }
}
`;

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-enter">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {children}
    </div>
  );
}