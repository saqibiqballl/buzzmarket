const mongoose = require('mongoose');

const rolesSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, index: true },
    description: { type: String, required: true },
    permissions: { type: [mongoose.Schema.Types.Mixed], default: [] } 
  },
  { versionKey: false }
);

const Roles = mongoose.model('roles', rolesSchema);

module.exports = Roles;
