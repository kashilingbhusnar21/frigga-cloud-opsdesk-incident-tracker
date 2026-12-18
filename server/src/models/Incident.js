const mongoose = require('mongoose');

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'Investigating', 'Resolved'];

const noteSchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: [true, 'Note author is required'],
      trim: true,
      maxlength: [80, 'Author name cannot exceed 80 characters'],
    },
    message: {
      type: String,
      required: [true, 'Note message is required'],
      trim: true,
      minlength: [2, 'Note message must be at least 2 characters'],
      maxlength: [1000, 'Note message cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    serviceName: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    severity: {
      type: String,
      enum: {
        values: SEVERITIES,
        message: `Severity must be one of: ${SEVERITIES.join(', ')}`,
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: `Status must be one of: ${STATUSES.join(', ')}`,
      },
      default: 'Open',
    },
    reporter: {
      type: String,
      required: [true, 'Reporter name is required'],
      trim: true,
      maxlength: [80, 'Reporter name cannot exceed 80 characters'],
    },
    assignee: {
      type: String,
      trim: true,
      default: 'Unassigned',
      maxlength: [80, 'Assignee name cannot exceed 80 characters'],
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Keep resolvedAt synchronized with status transitions.
incidentSchema.pre('save', function syncResolvedAt(next) {
  if (this.isModified('status')) {
    this.resolvedAt = this.status === 'Resolved' ? new Date() : null;
  }
  next();
});

const Incident = mongoose.model('Incident', incidentSchema);

module.exports = {
  Incident,
  SEVERITIES,
  STATUSES,
};
