const UserModel = require('../../Models/user');
const mongoose = require('mongoose');
var asyncLib = require("async");
// const {mainWeb} = require("../../util/API_Info");
const { validationResult } = require("express-validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { ObjectId } = require('mongodb');
const Joi = require('joi');

const loginSchema = Joi.object({
  usernameOrEmail: Joi.string().required(),
  password: Joi.string().optional(),
  user_login_code: Joi.string().optional(),
}).or('password', 'user_login_code'); 

exports.login = async (req, res, next) => {
  const { usernameOrEmail, password, user_login_code } = req.body;
  const MongoClient = mongoose.connection.client;
  const database = MongoClient.db('marketradar');
  const usersCollection = database.collection("users");
  const rolesCollection = database.collection("roles");

  const { error } = loginSchema.validate({ usernameOrEmail, password, user_login_code });

  const loginUser = async (user) => {
    try {

      if (!user.isActive) {
        return res.status(403).json({ error: "User is not active" }); 
      }

      const token = jwt.sign({ user }, process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: "24h",
      });

      if (user.roles) {
        const updatedRoles = await Promise.all(
          user.roles.map(async (role) => {
            const objectId = new ObjectId(role.id);
            const roleData = await rolesCollection.findOne({ _id: objectId });
            return roleData;
          })
        );

        user.roles = updatedRoles;
      }

      res.json({
        isLoggedIn: true,
        user: user,
        token: token,
      });
    } catch (e) {
      next(e);
    }
  };

  if (!error) {
    try {
      let user;
      if (user_login_code) {
        user = await usersCollection.findOne({ 
          $and: [{ user_login_code }, { $or: [{ email: usernameOrEmail }, { username: usernameOrEmail }] }]
        });
      } else if (password) {
        user = await usersCollection.findOne({
          $or: [{ email: usernameOrEmail }, { username: usernameOrEmail }]
        });
        if (user) {
          const isPasswordMatch = await bcrypt.compare(password, user.password);
          if (!isPasswordMatch) {
            return res.json({ error: "Invalid Credentials" });
          }
        }
      }

      if (!user) {
        return res.json({ error: "Invalid Credentials" });
      }

      await loginUser(user);

    } catch (e) {
      next(e);
    }
  } else {
    res.json({ error: "Failed to login", error });
  }
};

exports.directLogin = async (req, res) => {
  const { token } = req.body;
  // const token = req.headers['authorization']?.split(' ')[1];

  const MongoClient = mongoose.connection.client;
  const database = MongoClient.db('marketradar');
  const usersCollection = database.collection("users");

  if (!token) {
    return res.status(400).json({ error: "Token is required" });
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await usersCollection.findOne({ _id: new ObjectId(decoded.user._id) });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const currentTime = Date.now();
    const sessionStartTime = req.session.startTime || currentTime; 
    const sessionDuration = currentTime - sessionStartTime;

    if (sessionDuration > 24 * 60 * 60 * 1000) { 
      req.session.destroy(); 
      return res.status(403).json({ error: "Session expired, please log in again." });
    }

    if (!user.isActive) {
      return res.json({ error: "User is not active" });
    }

    req.session.user = user; 
    req.session.startTime = currentTime;
    res.json({ success: true, user });
  } catch (error) {
    return res.status(403).json({ error: "Invalid token" });
  }
};

exports.verifyToken = async (req, res, next) => {
  const { token } = req.body;
  const MongoClient = mongoose.connection.client;
  const database = MongoClient.db('marketradar');
  const usersCollection = database.collection("users");
  const rolesCollection = database.collection("roles");
  if (token) {
    try {
      jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET,
        async (error, decoded) => {
          if (error) {
            return res.json({ error: "invalid signature" });
          }
          delete decoded?.user?.password;
          // const newUser = await UserModel.findById(decoded?.user?._id);
          const newUser = await usersCollection.findOne({ _id: new ObjectId(decoded?.user._id) });


          if (newUser.roles) {
            const updatedRoles = await Promise.all(
              newUser.roles.map(async (role) => {
                const objectId = new ObjectId(role.id);
                const roles = await rolesCollection.findOne({ _id: objectId });
                return roles;
              })
            );
            newUser.roles = updatedRoles
          }

          if (!newUser.isActive) {
            return res.json({ error: "User is not active" });
          }

          if (newUser) {
            const user = {
              isLoggedIn: true,
              ...newUser,
              token,
            };

            res.json({ user });
          } else {
            res.json({ user: undefined });
          }
        }
      );
    } catch (e) {
      next(e);
    }
  } else {
    res.json({ error: "token is not provided" });
  }
};

exports.twitterAuthAccessToken = async (req, res) => {
  try {
    const { oauth_token, oauth_token_secret } =
      await oauth.getOAuthRequestToken();
    // Stores the token and secrets within the sessions (Secure because the session's data is stored on the backend)
    req.session.oauth_token = oauth_token;
    req.session.oauth_token_secret = oauth_token_secret;
    res.json({ oauth_token });
  } catch (error) {
    console.error(error);
  }
};

exports.twitterAuthAccessTokenClient = async (req, res) => {
  try {
    const { oauth_token: req_oauth_token, oauth_verifier } = req.body;
    const oauth_token = req.session.oauth_token;
    const oauth_token_secret = req.session.oauth_token_secret;

    if (oauth_token !== req_oauth_token) {
      res.status(403).json({ message: "Request tokens do not match" });
      return;
    }
    // Access tokens for user posting is aquired then stored in the user session
    const { oauth_access_token, oauth_access_token_secret } =
      await oauth.getOAuthAccessToken(
        oauth_token,
        oauth_token_secret,
        oauth_verifier
      );
    req.session.oauth_access_token = oauth_access_token;
    req.session.oauth_access_token_secret = oauth_access_token_secret;
    res.json({ success: true });
  } catch (error) {
    console.log(error);
    res.status(403).json({ message: "Missing access token" });
  }
};

exports.twitterLogout = async (req, res) => {
  try {
    req.session.oauth_token_secret = undefined;
    res.json({ success: true });
  } catch (error) {
    res.status(403).json({ message: "Missing, invalid, or expired tokens" });
  }
};
