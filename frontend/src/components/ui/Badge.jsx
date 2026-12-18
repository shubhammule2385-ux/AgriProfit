const TONES = {
  gold: 'bg-harvest-gold text-on-harvest-gold',
  amber: 'bg-harvest-yellow-container text-on-harvest-yellow-container',
  green: 'bg-light-secondary-container text-light-on-secondary-container',
  darkGreen: 'bg-light-primary-container text-harvest-gold',
  neutral: 'bg-light-surface-container text-light-on-surface-variant',
};

export default function Badge({ children, tone = 'gold', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${TONES[tone] || TONES.gold} ${className}`}
    >
      {children}
    </span>
  );
}
