import React, { useCallback, useEffect, useState } from 'react';
import {
  addIncidentNote,
  createIncident,
  deleteIncident,
  fetchIncidents,
  fetchIncidentStats,
  updateIncident,
} from './api/incidentApi';
import StatsBar from './components/StatsBar';
import FilterBar from './components/FilterBar';
import IncidentList from './components/IncidentList';
import IncidentFormModal from './components/IncidentFormModal';
import IncidentDetailModal from './components/IncidentDetailModal';

const INITIAL_STATS = {
  total: 0,
  open: 0,
  investigating: 0,
  resolved: 0,
  criticalOpen: 0,
};

const INITIAL_FILTERS = {
  search: '',
  status: '',
  severity: '',
};

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const loadDashboard = useCallback(async (activeFilters) => {
    try {
      setLoading(true);
      setError('');
      const [listData, statsData] = await Promise.all([
        fetchIncidents(activeFilters),
        fetchIncidentStats(),
      ]);
      setIncidents(listData);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboard(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, loadDashboard]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCreateIncident(formData) {
    await createIncident(formData);
    await loadDashboard(filters);
  }

  async function handleUpdateIncident(id, updates) {
    const updated = await updateIncident(id, updates);
    setSelectedIncident(updated);
    await loadDashboard(filters);
  }

  async function handleAddNote(id, note) {
    const updated = await addIncidentNote(id, note);
    setSelectedIncident(updated);
    await loadDashboard(filters);
  }

  async function handleDeleteIncident(id) {
    await deleteIncident(id);
    setSelectedIncident(null);
    await loadDashboard(filters);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <h1>OpsDesk</h1>
          <p>Lightweight Incident &amp; Bug Tracker for Engineering Teams</p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          + New Incident
        </button>
      </header>

      {error && <div className="alert-error">{error}</div>}

      <StatsBar stats={stats} />

      <FilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      <IncidentList
        incidents={incidents}
        loading={loading}
        onSelect={setSelectedIncident}
      />

      {showCreateModal && (
        <IncidentFormModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateIncident}
        />
      )}

      {selectedIncident && (
        <IncidentDetailModal
          key={selectedIncident._id}
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onUpdate={handleUpdateIncident}
          onAddNote={handleAddNote}
          onDelete={handleDeleteIncident}
        />
      )}
    </div>
  );
}
