interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color?: string;
  delay?: number;
  sub?: string;
}

export default function StatCard({ label, value, icon, color = '#c9a84c', delay = 0, sub }: StatCardProps) {
  return (
    <div
      className="rounded-2xl p-6 card-shadow card-shadow-hover animate-fade-up"
      style={{
        background: '#fff',
        borderTop: `3px solid ${color}`,
        animationDelay: `${delay}ms`,
        opacity: 0,
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest mb-2"
            style={{ color: '#9a8a72', fontFamily: 'DM Sans, sans-serif' }}>
            {label}
          </p>
          <p className="text-4xl font-light"
            style={{ fontFamily: 'Cormorant Garamond, serif', color: '#1a1209' }}>
            {value}
          </p>
          {sub && (
            <p className="text-xs mt-1" style={{ color: '#9a8a72' }}>{sub}</p>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${color}18` }}>
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
    </div>
  );
}
