import React, { useState } from 'react';

export default function IncidentDetailModal({
  incident,
  onClose,
  onUpdate,
  onAddNote,
  onDelete,
}) {
  const [status, setStatus] = useState(incident.status);
  const [severity, setSeverity] = useState(incident.severity);
  const [assignee, setAssignee] = useState(incident.assignee || 'Unassigned');
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteMessage, setNoteMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSaveChanges(e) {
    e.preventDefault();
    setError('');
    try {
      setSaving(true);
      await onUpdate(incident._id, { status, severity, assignee });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleNoteSubmit(e) {
    e.preventDefault();
    setError('');
    if (!noteAuthor.trim() || noteMessage.trim().length < 2) {
      setError('Please enter your name and an investigation note.');
      return;
    }

    try {
      setSaving(true);
      await onAddNote(incident._id, {
        author: noteAuthor.trim(),
        message: noteMessage.trim(),
      });
      setNoteMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError('');
    try {
      setSaving(true);
      await onDelete(incident._id);
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 id="detail-title">{incident.title}</h2>
            <div className="incident-sub">
              Service: <strong>{incident.serviceName}</strong> &middot; Reported by{' '}
              <strong>{incident.reporter}</strong>
              {incident.resolvedAt && (
                <>
                  {' '}&middot; Resolved{' '}
                  <strong>{new Date(incident.resolvedAt).toLocaleString()}</strong>
                </>
              )}
            </div>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <p style={{ marginTop: 0 }}>{incident.description}</p>

        <form onSubmit={handleSaveChanges}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="detail-status">Status</label>
              <select
                id="detail-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Open">Open</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="detail-severity">Severity</label>
              <select
                id="detail-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="detail-assignee">Assignee</label>
            <input
              id="detail-assignee"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            {!confirmDelete ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmDelete(true)}
              >
                Delete Incident
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={saving}
                  onClick={handleDelete}
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <hr style={{ margin: '20px 0', border: 0, borderTop: '1px solid var(--border)' }} />

        <h3 style={{ margin: '0 0 8px', fontSize: '1rem' }}>
          Investigation Timeline ({incident.notes?.length || 0})
        </h3>

        <div className="notes-list">
          {(!incident.notes || incident.notes.length === 0) && (
            <div className="incident-sub">No investigation notes added yet.</div>
          )}
          {incident.notes?.map((note) => (
            <div key={note._id} className="note-item">
              <div className="note-meta">
                <strong>{note.author}</strong> &middot;{' '}
                {new Date(note.createdAt).toLocaleString()}
              </div>
              <div>{note.message}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleNoteSubmit}>
          <div className="form-group">
            <label htmlFor="note-author">Your Name</label>
            <input
              id="note-author"
              placeholder="e.g., Kashiling"
              value={noteAuthor}
              onChange={(e) => setNoteAuthor(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="note-message">Add Update</label>
            <textarea
              id="note-message"
              rows={2}
              placeholder="Share root cause findings or mitigation steps..."
              value={noteMessage}
              onChange={(e) => setNoteMessage(e.target.value)}
            />
          </div>
          <div className="modal-actions">
            <button type="submit" className="btn btn-secondary" disabled={saving}>
              Post Note
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
