export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 420"
      role="img"
      aria-label="Illustration of a hospital floor plan with a navigation path"
      className={className}
    >
      <defs>
        <marker
          id="disha-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" style={{ fill: 'rgb(var(--primary))' }} />
        </marker>
      </defs>

      {/* Building shell */}
      <rect
        x="60"
        y="40"
        width="520"
        height="340"
        rx="16"
        style={{ fill: 'rgb(var(--surface))', stroke: 'rgb(var(--border))', strokeWidth: 2 }}
      />

      {/* Internal walls */}
      <g style={{ stroke: 'rgb(var(--border))', strokeWidth: 1.5 }} fill="none">
        <path d="M60 190 H 580" />
        <path d="M60 300 H 580" />
        <path d="M210 40 V 380" />
        <path d="M360 190 V 380" />
        <path d="M500 40 V 190" />
      </g>

      {/* Rooms */}
      <g
        style={{ fill: 'rgb(var(--secondary))', stroke: 'rgb(var(--border))', strokeWidth: 1 }}
      >
        <rect x="76" y="56" width="108" height="118" rx="10" />
        <rect x="224" y="56" width="108" height="118" rx="10" />
        <rect x="372" y="56" width="108" height="118" rx="10" />
        <rect x="516" y="56" width="48" height="118" rx="10" />
        <rect x="76" y="206" width="108" height="78" rx="10" />
        <rect x="224" y="206" width="108" height="78" rx="10" />
        <rect x="76" y="316" width="108" height="48" rx="10" />
        <rect x="224" y="316" width="108" height="48" rx="10" />
        <rect x="392" y="316" width="152" height="48" rx="10" />
      </g>

      {/* Labels */}
      <g
        style={{ fill: 'rgb(var(--muted))', fontSize: 13, fontFamily: 'var(--font-body)' }}
      >
        <text x="130" y="120" textAnchor="middle">Registration</text>
        <text x="278" y="120" textAnchor="middle">General OPD</text>
        <text x="426" y="120" textAnchor="middle">Pharmacy</text>
        <text x="130" y="250" textAnchor="middle">Help desk</text>
        <text x="278" y="250" textAnchor="middle">Waiting</text>
        <text x="130" y="344" textAnchor="middle">Toilets</text>
        <text x="278" y="344" textAnchor="middle">Lift</text>
        <text x="468" y="344" textAnchor="middle">Laboratory</text>
      </g>

      {/* Navigation path */}
      <path
        d="M590 390 L590 380 L470 380 L470 250 L278 250 L278 206 L130 206"
        fill="none"
        style={{ stroke: 'rgb(var(--primary))', strokeWidth: 3, strokeDasharray: '1 10', strokeLinecap: 'round' }}
        markerEnd="url(#disha-arrow)"
      />

      {/* Current location marker */}
      <circle
        cx="590"
        cy="388"
        r="9"
        style={{ fill: 'rgb(var(--primary) / 0.25)' }}
      />
      <circle cx="590" cy="388" r="5" style={{ fill: 'rgb(var(--primary))' }} />

      {/* Destination marker */}
      <path
        d="M130 186 C124 186 120 190 120 196 C120 205 130 214 130 214 C130 214 140 205 140 196 C140 190 136 186 130 186 Z"
        style={{ fill: 'rgb(var(--warning))' }}
      />
      <circle cx="130" cy="196" r="2.4" style={{ fill: '#fff' }} />
    </svg>
  );
}
