const permissionController = require('../Controller/app_permission');


const mergePermissions = (roles) => {
  const mergedPermissions = [];
  roles?.forEach(role => {
    role?.permissions?.forEach(rolePermission => {
      let moduleEntry = mergedPermissions.find(p => p.module === rolePermission.module);
      if (!moduleEntry) {
        moduleEntry = {
          module: rolePermission.module,
          enable: rolePermission.enable,
          id: rolePermission.id,
          submodules: []
        };
        mergedPermissions.push(moduleEntry);
      } else {
        moduleEntry.enable = moduleEntry.enable || rolePermission.enable;
      }
      rolePermission.submodules.forEach(roleSubmodule => {
        let submoduleEntry = moduleEntry.submodules.find(s => s.submodule === roleSubmodule.submodule);
        if (!submoduleEntry) {
          submoduleEntry = {
            submodule: roleSubmodule.submodule,
            enable: roleSubmodule.enable,
            id: roleSubmodule.id,
            features: []
          };
          moduleEntry.submodules.push(submoduleEntry);
        } else {
          submoduleEntry.enable = submoduleEntry.enable || roleSubmodule.enable;
        }
        roleSubmodule.features.forEach(roleFeature => {
          let featureEntry = submoduleEntry.features.find(f => f.id === roleFeature.id);
          if (!featureEntry) {
            featureEntry = {
              id: roleFeature.id,
              name: roleFeature.name,
              label: roleFeature.label,
              enable: roleFeature.enable,
              otherPermissions: roleFeature?.otherPermissions
            };
            submoduleEntry.features.push(featureEntry);
          } else {
            featureEntry.enable = featureEntry.enable || roleFeature.enable;
          }
        });
      });
    });
  });

  return mergedPermissions;
}

const addFeatureToSubModule = async (permissions, moduleId, subModuleId, newFeature) => {
  const module = permissions.find(mod => mod.id === moduleId);

  if (!module) {
    console.error(`Module with ID '${moduleId}' not found.`);
    return permissions;
  }

  const subModule = module.submodules.find(sub => sub.id === subModuleId);

  if (!subModule) {
    console.error(`Submodule with ID '${subModuleId}' not found.`);
    return permissions;
  }

  if (!Array.isArray(subModule.features)) {
    subModule.features = [];
  }

  const featureIndex = subModule.features.findIndex(
    feature => feature.id === newFeature.id
  );

  if (featureIndex !== -1) {
    // Update the existing feature
    console.log(`Feature '${newFeature.id}' already exists in submodule '${subModuleId}', updating it.`);
    subModule.features[featureIndex] = newFeature;
    await permissionController.updateFeature(moduleId, subModuleId, newFeature.id, newFeature)
  } else {
    // Add the new feature
    subModule.features.push(newFeature);
    console.log(`Feature '${newFeature.id}' added to submodule '${subModuleId}'.`);
  }

  return permissions;
};

const removeFeatureFromSubModule = async (permissions, moduleId, subModuleId, featureId) => {
  const module = permissions.find(mod => mod.id === moduleId);

  if (!module) {
    console.error(`Module with ID '${moduleId}' not found.`);
    return permissions;
  }

  const subModule = module.submodules.find(sub => sub.id === subModuleId);

  if (!subModule) {
    console.error(`Submodule with ID '${subModuleId}' not found.`);
    return permissions;
  }

  if (!Array.isArray(subModule.features)) {
    console.error(`No features array found in submodule '${subModuleId}'.`);
    return permissions;
  }

  const featureIndex = subModule.features.findIndex(
    feature => feature.id === featureId
  );

  if (featureIndex !== -1) {
    const [removedFeature] = subModule.features.splice(featureIndex, 1);
    console.log(`Feature '${featureId}' removed from submodule '${subModuleId}'.`);
    
    try {
      await permissionController.removeFeature(moduleId, subModuleId, featureId);
    } catch (error) {
      console.error(`Error deleting feature '${featureId}' from database:`, error.message);
      
      subModule.features.splice(featureIndex, 0, removedFeature);
      throw error;
    }
  } else {
    console.log(`Feature '${featureId}' not found in submodule '${subModuleId}'.`);
  }

  return permissions;
};


module.exports = {
  mergePermissions,
  addFeatureToSubModule,
  removeFeatureFromSubModule
}