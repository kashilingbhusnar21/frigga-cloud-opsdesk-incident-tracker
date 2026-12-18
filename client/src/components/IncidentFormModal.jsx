import React, { useState } from 'react';

const INITIAL_FORM = {
  title: '',
  serviceName: '',
  severity: 'Medium',
  reporter: '',
  assignee: '',
  description: '',
};

export default function IncidentFormModal({ onClose, onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="new-incident-title">
      <div className="modal">
        <div className="modal-header">
          <h2 id="new-incident-title">Log New Incident</h2>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              name="title"
              required
              placeholder="e.g., Payment webhook returning 502"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="serviceName">Service Name *</label>
              <input
                id="serviceName"
                name="serviceName"
                required
                placeholder="e.g., billing-api"
                value={form.serviceName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="severity">Severity</label>
              <select id="severity" name="severity" value={form.severity} onChange={handleChange}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="reporter">Reporter *</label>
              <input
                id="reporter"
                name="reporter"
                required
                placeholder="Your name"
                value={form.reporter}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="assignee">Assignee (optional)</label>
              <input
                id="assignee"
                name="assignee"
                placeholder="e.g., On-call Engineer"
                value={form.assignee}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              required
              rows={4}
              placeholder="Describe impact, symptoms, and reproduction steps..."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
