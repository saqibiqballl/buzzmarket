const RolesPermissionModal = require('../../Models/roles');
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');

const CreateRole = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    try {
        const { name, description } = req.body;

        const data = {
            name,
            description,
            permissions: []
        };

        const roleCreated = await rolesCollection.insertOne(data);

        return res.status(200).json({ message: "Role Added", role: roleCreated.ops[0] });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const UpdateRole = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    try {
        const { roleId } = req.params;
        const { name, description } = req.body;
        const objectId = new ObjectId(roleId);

        const updateData = {
            $set: {
                name,
                description
            }
        };

        const result = await rolesCollection.updateOne({ _id: objectId }, updateData);

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "Role not found" });
        }

        const updatedRole = await rolesCollection.findOne({ _id: objectId });

        return res.status(200).json({ message: "Role updated successfully", role: updatedRole });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};


const DeleteRole = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");
    const usersCollection = database.collection("users");

    try {
        const { roleId } = req.params;

        const objectId = new ObjectId(roleId);

        const result = await rolesCollection.deleteOne({ _id: objectId });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "Role not found" });
        }

        await usersCollection.updateMany(
            { "roles.id": roleId },
            { $pull: { roles: { id: roleId } } }
        );

        return res.status(200).json({ message: "Role deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const GetRole = async (req, res, next) => {
    try {
        const { roleId } = req.params;

        const role = await RolesPermissionModal.findById(roleId);

        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }

        return res.status(200).json({ role });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const GetRoles = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");
    try {
        const { pageSize = 10,
            page = 1,
            searchValue } = req.body;

        const filter = {};

        if (searchValue) {
            filter.$or = [
                { name: { $regex: searchValue, $options: 'i' } },
                { description: { $regex: searchValue, $options: 'i' } }
            ];
        }

        const roles = await rolesCollection.find(filter)
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .toArray();

        const total = await rolesCollection.countDocuments(filter);

        return res.status(200).json({ roles, total });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const GetRolesList = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");
    try {
        const roles = await rolesCollection.find({}, { projection: { _id: 1, name: 1 } }).toArray();
        return res.status(200).json({ roles, total: roles.length });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};


const AddOrUpdatePermissions = async (req, res, next) => {
    const socketIO = req.app.get('io')
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const rolesCollection = database.collection("roles");

    try {
        const { roleId } = req.params;
        const { rolesIds, permissions } = req.body;

        const existingRole = await rolesCollection.findOne({ _id: new ObjectId(roleId) });
        if (!existingRole) {
            return res.status(404).json({ message: "Role not found" });
        }

        const result = await rolesCollection.updateOne(
            { _id: new ObjectId(roleId) },
            {
                $set: {
                    permissions: permissions
                }
            }
        );

        const objectIds = rolesIds.map((id) => {
            if (!ObjectId.isValid(id)) {
                throw new Error(`Invalid ObjectId: ${id}`);
            }
            return new ObjectId(id);
        });

        const roles = await rolesCollection.find({ _id: { $in: objectIds } }).toArray();

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "Role not found" });
        }

        socketIO.emit('rolePermissionsUpdated', roles);

        return res.status(200).json({ message: "Permissions updated successfully", data: roles });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    CreateRole,
    UpdateRole,
    DeleteRole,
    GetRole,
    GetRoles,
    GetRolesList,
    AddOrUpdatePermissions
};