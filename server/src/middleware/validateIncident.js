const { SEVERITIES, STATUSES } = require('../models/Incident');
const { AppError } = require('./errorHandler');

/**
 * Validates payload for creating a new incident before hitting the database.
 */
function validateCreateIncident(req, res, next) {
  const { title, description, serviceName, reporter, severity, status } = req.body;
  const errors = [];

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.push('Title is required and must be at least 3 characters.');
  }
  if (!description || typeof description !== 'string' || description.trim().length < 5) {
    errors.push('Description is required and must be at least 5 characters.');
  }
  if (!serviceName || typeof serviceName !== 'string' || !serviceName.trim()) {
    errors.push('Service name is required.');
  }
  if (!reporter || typeof reporter !== 'string' || !reporter.trim()) {
    errors.push('Reporter name is required.');
  }
  if (severity !== undefined && !SEVERITIES.includes(severity)) {
    errors.push(`Severity must be one of: ${SEVERITIES.join(', ')}.`);
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${STATUSES.join(', ')}.`);
  }

  if (errors.length > 0) {
    return next(new AppError('Invalid incident payload', 400, errors));
  }
  return next();
}

/**
 * Validates payload for adding an investigation note to an incident.
 */
function validateNotePayload(req, res, next) {
  const { author, message } = req.body;
  const errors = [];

  if (!author || typeof author !== 'string' || !author.trim()) {
    errors.push('Author is required.');
  }
  if (!message || typeof message !== 'string' || message.trim().length < 2) {
    errors.push('Message is required and must be at least 2 characters.');
  }

  if (errors.length > 0) {
    return next(new AppError('Invalid note payload', 400, errors));
  }
  return next();
}

module.exports = {
  validateCreateIncident,
  validateNotePayload,
};
