const mongoose = require('mongoose');

const featureSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  label: { type: String, required: true },
  enable: { type: Boolean, default: false },
  otherPermissions: { type: mongoose.Schema.Types.Mixed }
});

const submoduleSchema = new mongoose.Schema({
  submodule: { type: String, required: true },
  enable: { type: Boolean, default: false },
  id: { type: String, required: true },
  features: [featureSchema]
});

const moduleSchema = new mongoose.Schema({
  module: { type: String, required: true },
  enable: { type: Boolean, default: false }, 
  id: { type: String, required: true },
  submodules: [submoduleSchema]
});

const permissionsSchema = new mongoose.Schema({
  _id: { type: String, default: 'app_permission' },
  permissions: [moduleSchema]
}, {
  collection: 'app_permissions',
  capped: { size: 100000, max: 1 } // Ensures only one document can exist
});

// Create unique index to ensure single document
permissionsSchema.index({ _id: 1 }, { unique: true });

const Permissions = mongoose.model('app_permissions', permissionsSchema, 'marketradar');

module.exports = Permissions;