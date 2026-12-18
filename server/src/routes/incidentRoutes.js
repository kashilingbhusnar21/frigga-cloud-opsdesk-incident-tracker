const express = require('express');
const {
  getIncidents,
  getIncidentStats,
  getIncidentById,
  createIncident,
  updateIncident,
  addIncidentNote,
  deleteIncident,
} = require('../controllers/incidentController');
const {
  validateCreateIncident,
  validateNotePayload,
} = require('../middleware/validateIncident');

const router = express.Router();

router.get('/stats', getIncidentStats);
router.get('/', getIncidents);
router.post('/', validateCreateIncident, createIncident);
router.get('/:id', getIncidentById);
router.patch('/:id', updateIncident);
router.post('/:id/notes', validateNotePayload, addIncidentNote);
router.delete('/:id', deleteIncident);

module.exports = router;
