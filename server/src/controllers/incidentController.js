const { Incident, SEVERITIES, STATUSES } = require('../models/Incident');
const { AppError } = require('../middleware/errorHandler');

/**
 * GET /api/incidents
 * Lists incidents with optional status, severity, and keyword search filters.
 */
async function getIncidents(req, res, next) {
  try {
    const { status, severity, search } = req.query;
    const filter = {};

    if (status && STATUSES.includes(status)) {
      filter.status = status;
    }
    if (severity && SEVERITIES.includes(severity)) {
      filter.severity = severity;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { serviceName: regex },
        { reporter: regex },
        { assignee: regex },
      ];
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: incidents });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/incidents/stats
 * Returns aggregate incident counts for the dashboard summary cards.
 */
async function getIncidentStats(req, res, next) {
  try {
    const [total, open, investigating, resolved, criticalOpen] = await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status: 'Open' }),
      Incident.countDocuments({ status: 'Investigating' }),
      Incident.countDocuments({ status: 'Resolved' }),
      Incident.countDocuments({ severity: 'Critical', status: { $ne: 'Resolved' } }),
    ]);

    res.json({
      success: true,
      data: { total, open, investigating, resolved, criticalOpen },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/incidents/:id
 * Fetches a single incident by ID.
 */
async function getIncidentById(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }
    return res.json({ success: true, data: incident });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/incidents
 * Creates a new incident.
 */
async function createIncident(req, res, next) {
  try {
    const { title, description, serviceName, severity, status, reporter, assignee } = req.body;
    const incident = await Incident.create({
      title,
      description,
      serviceName,
      severity,
      status,
      reporter,
      assignee: assignee && assignee.trim() ? assignee : 'Unassigned',
    });

    res.status(201).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/incidents/:id
 * Updates allowed fields on an existing incident and runs schema validators.
 */
async function updateIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }

    const allowedFields = ['title', 'description', 'serviceName', 'severity', 'status', 'assignee'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        incident[field] = req.body[field];
      }
    }

    await incident.save();
    return res.json({ success: true, data: incident });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/incidents/:id/notes
 * Appends an investigation note to an incident's timeline.
 */
async function addIncidentNote(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }

    incident.notes.push({
      author: req.body.author,
      message: req.body.message,
    });

    await incident.save();
    return res.status(201).json({ success: true, data: incident });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/incidents/:id
 * Deletes an incident by ID.
 */
async function deleteIncident(req, res, next) {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return next(new AppError('Incident not found', 404));
    }
    return res.json({ success: true, message: 'Incident deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getIncidents,
  getIncidentStats,
  getIncidentById,
  createIncident,
  updateIncident,
  addIncidentNote,
  deleteIncident,
};
