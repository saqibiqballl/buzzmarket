const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const { validationResult } = require("express-validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const emailValidator = require('email-validator');
const dns = require('dns').promises;
const { mergePermissions } = require('../../Util/functions')
const { menuItems } = require("../../Util/appMenuList")

const isDomainActive = async (domain) => {
    try {
        const mxRecords = await dns.resolveMx(domain);
        return mxRecords && mxRecords.length > 0;
    } catch (error) {
        console.error(`Failed to resolve MX records for domain ${domain}:`, error);
        return false;
    }
};

const getUserMenu = async (req, res, next) => {
    const { email } = req.body;

    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const usersCollection = database.collection("users");
    const rolesCollection = database.collection("roles");

    try {
        const user = await usersCollection.findOne({ email: email });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        if (user.roles) {
            const updatedRoles = await Promise.all(
                user.roles.map(async (role) => {
                    const objectId = new ObjectId(role.id);
                    const roles = await rolesCollection.findOne({ _id: objectId });
                    return roles;
                })
            );

            user.roles = updatedRoles
        }

        const mergedPermissions = mergePermissions(user.roles);

        const menu = {};

        const allMenuItems = menuItems();

        allMenuItems.forEach(item => {
            const hasAccess = mergedPermissions.some(permission =>
                permission.id === item.id && permission.enable
            );

            if (hasAccess) {
                menu[item.title] = item.submenu.filter(sub =>
                    mergedPermissions.some(permission =>
                        permission.submodules.some(submodule =>
                            submodule.id === sub.id && submodule.enable
                        )
                    )
                );
            }
        });

        res.json(menu);
    } catch (e) {
        next(e);
    }
};

const CreateRadarUser = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const usersCollection = database.collection("users");
    const { isActive, email, name, password, phoneNumber, roles } = req.body;

    const domain = email.split('@')[1];

    if (!emailValidator.validate(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    const isActiveDomain = await isDomainActive(domain);
    if (!isActiveDomain) {
        return res.status(400).json({ message: "Email domain is not active" });
    }

    const errors = validationResult(req).formatWith((e) => e.msg);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: "Validation failed", ...errors.mapped() });
    }

    try {

        const existingUser = await usersCollection.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "User with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const data = {
            name,
            email,
            password: hashedPassword,
            user_login_code: new ObjectId().toString(),
            phoneNumber,
            isActive,
            isAdmin: false,
            isApproved: true,
            isVerified: true,
            verified: true,
            roles
        };


        const userCreated = await usersCollection.insertOne(data);

        return res.status(201).json({
            message: "User Created",
            user: {
                id: userCreated.insertedId,
                name: data.name,
                email: data.email,
                user_login_code: data.user_login_code,
                roles: data.roles
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const RadarUserRegisteration = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const usersCollection = database.collection("users");
    const { email, password } = req.body;

    const domain = email.split('@')[1];

    if (!emailValidator.validate(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    const isActive = await isDomainActive(domain);
    if (!isActive) {
        return res.status(400).json({ message: "Email domain is not active" });
    }

    const errors = validationResult(req).formatWith((e) => e.msg);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: "Validation failed", ...errors.mapped() });
    }

    try {

        const existingUser = await usersCollection.findOne({ email });

        if (existingUser) {
            return res.status(409).json({ message: "User with this email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const data = {
            email,
            password: hashedPassword,
            user_login_code: new ObjectId().toString(),
            isAdmin: false,
            isApproved: true,
            isVerified: true,
            verified: true,
            roles: []
        };

        await usersCollection.insertOne(data);

        return res.status(201).json({
            message: "User Registered successfully",
            user: {
                email: data.email,
                user_login_code: data.user_login_code,
            },
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};


const GetRadarUsers = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const usersCollection = database.collection("users");
    try {
        const { pageSize = 10,
            page = 1,
            searchValue } = req.body;

        const filter = {};

        if (searchValue) {
            filter.$or = [
                { name: { $regex: searchValue, $options: 'i' } },
            ];
        }

        const users = await usersCollection.find(filter)
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .toArray();

        const total = await usersCollection.countDocuments(filter);

        const filteredUsers = users.filter((user) => !user.isAdmin)

        return res.status(200).json({ users: filteredUsers, total });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const UpdateRadarUsers = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const usersCollection = database.collection("users");
    const rolesCollection = database.collection("roles");

    const errors = validationResult(req).formatWith((e) => e.msg);
    if (!errors.isEmpty()) {
        return res.status(400).json({ error: "Validation failed", ...errors.mapped() });
    }


    try {
        const { userId } = req.params;
        const { isActive, email, name, password, phoneNumber, roles } = req.body;

        const objectId = new ObjectId(userId);

        const updateData = {
            $set: { isActive, email, name, phoneNumber, roles }
        };

        // if (password) {
        //     const hashedPassword = await bcrypt.hash(password, 10);
        //     updateData.$set.password = hashedPassword;
        // }


        const result = await usersCollection.findOneAndUpdate(
            { _id: objectId },
            updateData,
            { returnDocument: 'after' }
        );

        const updatedUser = result.value;

        if (updatedUser === null) {
            return res.status(404).json({ message: "User not found" });
        }


        if (updatedUser.roles) {
            const updatedRoles = await Promise.all(
              updatedUser.roles.map(async (role) => {
                const objectId = new ObjectId(role.id);
                const roles = await rolesCollection.findOne({ _id: objectId });
                return roles;
              })
            );
            
            updatedUser.roles = updatedRoles
          }

        return res.status(200).json({
            message: "User updated successfully",
            user: updatedUser
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

const DeleteRadarUser = async (req, res, next) => {
    const MongoClient = mongoose.connection.client;
    const database = MongoClient.db('marketradar');
    const usersCollection = database.collection("users");

    try {
        const { userId } = req.params;

        const objectId = new ObjectId(userId);

        const result = await usersCollection.deleteOne({ _id: objectId });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "Role not found" });
        }

        return res.status(200).json({ message: "Role deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getUserMenu,
    CreateRadarUser,
    RadarUserRegisteration,
    GetRadarUsers,
    UpdateRadarUsers,
    DeleteRadarUser
};