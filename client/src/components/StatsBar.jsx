import React from 'react';

export default function StatsBar({ stats }) {
  const cards = [
    { label: 'Total Incidents', value: stats.total },
    { label: 'Open', value: stats.open },
    { label: 'Investigating', value: stats.investigating },
    { label: 'Resolved', value: stats.resolved },
    { label: 'Critical Open', value: stats.criticalOpen, critical: true },
  ];

  return (
    <section className="stats-grid" aria-label="Incident summary">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`stat-card${card.critical ? ' critical' : ''}`}
        >
          <div className="stat-label">{card.label}</div>
          <div className="stat-value">{card.value}</div>
        </div>
      ))}
    </section>
  );
}
