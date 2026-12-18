import React from 'react';

const STATUSES = ['Open', 'Investigating', 'Resolved'];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function FilterBar({ filters, onChange, onReset }) {
  const hasFilters = filters.search || filters.status || filters.severity;

  return (
    <section className="filter-bar" aria-label="Filter incidents">
      <input
        type="search"
        placeholder="Search by title, service, reporter, or assignee..."
        value={filters.search}
        onChange={(e) => onChange('search', e.target.value)}
      />

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onChange('status', e.target.value)}
      >
        <option value="">All Statuses</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by severity"
        value={filters.severity}
        onChange={(e) => onChange('severity', e.target.value)}
      >
        <option value="">All Severities</option>
        {SEVERITIES.map((severity) => (
          <option key={severity} value={severity}>
            {severity}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          Clear
        </button>
      )}
    </section>
  );
}
