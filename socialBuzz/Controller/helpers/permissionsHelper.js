const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const { mergePermissions, addFeatureToSubModule, removeFeatureFromSubModule } = require("../../Util/functions");
const permissionController = require('../../Controller/app_permission');
const uri = 'mongodb://marketRadar:Qk6E5jUjlQfHot7@162.251.165.147:27017/socialradar?authSource=admin';

const connectDB = async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  }
  return mongoose.connection;
};


const AddFeatureToRole = async (featureId, addedFeature, rolesIds, moduleId, subModuleId, isProject = false) => {
  await connectDB();
  try {
    console.log('Adding feature to roles and permissions');
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const objectIds = rolesIds.map((id) => {
      if (!ObjectId.isValid(id)) {
        throw new Error(`Invalid ObjectId: ${id}`);
      }
      return new ObjectId(id);
    });

    const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();
    if (!roles || roles.length === 0) {
      throw new Error("No roles found with the provided IDs.");
    }

    const newFeature = {
      id: featureId,
      name: addedFeature.name,
      label: addedFeature.name,
      enable: true,
      project: isProject,
      otherPermissions: null
    };

    console.log('New feature to add:', newFeature);

    const mergedPermissions = mergePermissions(roles);
    const updatedPermissions = await addFeatureToSubModule(mergedPermissions, moduleId, subModuleId, newFeature);

    await permissionController.addFeature(
      moduleId,
      subModuleId,
      newFeature
    );

    const result = await rolesCollection.updateMany(
      { _id: { $in: objectIds } },
      { $set: { permissions: updatedPermissions } }
    );

    if (result.matchedCount === 0) {
      return { success: false, message: "No roles found to update." };
    }

    console.log('Roles updated successfully:', result.modifiedCount);
    return { success: true, modifiedCount: result.modifiedCount };
  } catch (error) {
    console.error('Error in AddFeatureToRole:', error.message);
    return { success: false, message: error.message };
  }
};

const RemoveFeatureFromRole = async (featureId, rolesIds, moduleId, subModuleId) => {
  console.log('Removing feature from roles and permissions');
  await connectDB();
  try {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    const objectIds = rolesIds.map((id) => {
      if (!ObjectId.isValid(id)) {
        throw new Error(`Invalid ObjectId: ${id}`);
      }
      return new ObjectId(id);
    });

    const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();
    if (!roles || roles.length === 0) {
      throw new Error("No roles found with the provided IDs.");
    }

    const mergedPermissions = mergePermissions(roles);
    const updatedPermissions = await removeFeatureFromSubModule(mergedPermissions, moduleId, subModuleId, featureId);

    const result = await rolesCollection.updateMany(
      { _id: { $in: objectIds } },
      { $set: { permissions: updatedPermissions } }
    );

    await permissionController.removeFeature(
      moduleId,
      subModuleId,
      featureId
    );

    if (result.matchedCount === 0) {
      return { success: false, message: "No roles found to update." };
    }

    console.log('Roles updated successfully:', result.modifiedCount);
    return { success: true, modifiedCount: result.modifiedCount };
  } catch (error) {
    console.error('Error in RemoveFeatureFromRole:', error.message);
    return { success: false, message: error.message };
  }
};

module.exports = {
  AddFeatureToRole,
  RemoveFeatureFromRole
};
