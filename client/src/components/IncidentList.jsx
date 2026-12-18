import React from 'react';

function formatDate(dateString) {
  return new Date(dateString).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function IncidentList({ incidents, loading, onSelect }) {
  if (loading) {
    return (
      <div className="incident-table-wrap">
        <div className="empty-state">Loading incidents...</div>
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="incident-table-wrap">
        <div className="empty-state">
          No incidents match your current filters. Click <strong>+ New Incident</strong> to log one.
        </div>
      </div>
    );
  }

  return (
    <div className="incident-table-wrap">
      <table className="incident-table">
        <thead>
          <tr>
            <th>Incident</th>
            <th>Service</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Assignee</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident._id} onClick={() => onSelect(incident)}>
              <td>
                <div className="incident-title">{incident.title}</div>
                <div className="incident-sub">
                  Reported by {incident.reporter} &middot; {incident.notes?.length || 0} notes
                </div>
              </td>
              <td>{incident.serviceName}</td>
              <td>
                <span className={`badge sev-${incident.severity}`}>
                  {incident.severity}
                </span>
              </td>
              <td>
                <span className={`badge status-${incident.status}`}>
                  {incident.status}
                </span>
              </td>
              <td>{incident.assignee || 'Unassigned'}</td>
              <td>{formatDate(incident.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
