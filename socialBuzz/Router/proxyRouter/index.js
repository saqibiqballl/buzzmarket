// @ts-nocheck

// API routes for oEmbed API proxies


const proxyRouter = require('express').Router();

const axios = require('axios').default;

const {

  api: {

    proxy: { facebookToken, instagramToken },

  },
} = require('../../Util/config.js');

const oauth = require('../../Util/oauth-promise')(

  process.env.CALLBACK_URL ||

    'https://peach.ipat.gatech.edu/social-media-dashboard'

);



// /**

//  * @swagger
//  * tags:

//  *   name: Proxy 

//  *   description: API for managing Proxy

//  */

// /**
//  * @swagger
//  * /proxy/twitter:
//  *   get:
//  *     summary: Get Twitter oEmbed data
//  *     tags: [Proxy]

//  *     parameters:

//  *       - name: url
//  *         in: query

//  *         required: true
//  *         description: The URL to embed

//  *         schema:
//  *           type: string

//  *     responses:
//  *       200:
//  *         description: Successful response with oEmbed data

//  *       400:
//  *         description: Bad request
//  */

proxyRouter.get('/twitter', async (req, res) => {

  const { url } = req.query;

  try {

    const response = await axios({
      method: 'GET',

      baseURL: 'https://publish.twitter.com',

      url: '/oembed',
      params: {

        url,

        omit_script: '1',

        maxwidth: 400,

      },

    });

    res.status(200).send(response.data);

  } catch (err) {

    const { response: errResponse } = err;

    if (errResponse) {

      res.status(errResponse.status).send(errResponse.data);

    }

  }
});

// /**

//  * @swagger
//  * /proxy/facebook:

//  *   get:
//  *     summary: Get Facebook oEmbed data

//  *     tags: [Proxy]

//  *     parameters:
//  *       - name: url

//  *         in: query
//  *         required: true

//  *         description: The URL to embed

//  *         schema:
//  *           type: string

//  *     responses:

//  *       200:
//  *         description: Successful response with oEmbed data

//  *       400:
//  *         description: Bad request

//  */
proxyRouter.get('/facebook', async (req, res) => {

  const { url } = req.query;

  try {

    const response = await axios({

      method: 'GET',

      baseURL: 'https://graph.facebook.com',

      url: '/v10.0/oembed_post',

      params: {

        url,

        access_token: facebookToken,
        omitscript: 'true',
        maxwidth: 400,

      },

    });

    res.status(200).send(response.data);

  } catch (err) {

    const { response: errResponse } = err;

    if (errResponse) {
      res.status(errResponse.status).send(errResponse.data);

    }

  }
});


// /**

//  * @swagger
//  * /proxy/instagram:
//  *   get:
//  *     summary: Get Instagram oEmbed data

//  *     tags: [Proxy]

//  *     parameters:

//  *       - name: url
//  *         in: query
//  *         required: true
//  *         description: The URL to embed

//  *         schema:
//  *           type: string
//  *     responses:
//  *       200:

//  *         description: Successful response with oEmbed data

//  *       400:

//  *         description: Bad request
//  */
proxyRouter.get('/instagram', async (req, res) => {

  const { url } = req.query;

  try {

    const response = await axios({

      method: 'GET',
      baseURL: 'https://graph.facebook.com',
      url: '/v10.0/instagram_oembed',

      params: {
        url,

        access_token: instagramToken,
        omitscript: 'true',
        maxwidth: 400,

      },

    });

    res.status(200).send(response.data);

  } catch (err) {

    const { response: errResponse } = err;
    if (errResponse) {
      res.status(errResponse.status).send(errResponse.data);

    }
  }
});


// /**

//  * @swagger

//  * /proxy/twitter/tweet:

//  *   post:
//  *     summary: Post a tweet

//  *     tags: [Proxy]
//  *     requestBody:
//  *       required: true
//  *       content:

//  *         application/json:

//  *           schema:
//  *             type: object
//  *             properties:
//  *               status:

//  *                 type: string

//  *                 description: The tweet content

//  *     responses:

//  *       200:
//  *         description: Successful response with tweet data

//  *       400:
//  *         description: Bad request
//  *       401:
//  *         description: Unauthorized

//  */

proxyRouter.post('/twitter/tweet', async (req, res) => {
  try {

    const oauth_access_token_secret = req.session.oauth_access_token_secret;
    const oauth_access_token = req.session.oauth_access_token;

    const response = await oauth.post(

      'https://api.twitter.com/1.1/statuses/update.json',

      oauth_access_token,

      oauth_access_token_secret,
      req.body

    );
    res.json(JSON.parse(response.data));
  } catch (error) {
    try {

      console.log(error);

      responseError = JSON.parse(error.data).errors[0];

      responseCode = responseError.code;

      // Escalates code 220 which is "credentials do not allow access to this resource" message into unauthorized

      if (responseError.code == 220) {

        responseCode = 401;
      } // Escalates { code: 187, message: 'Status is a duplicate.' } into a 400 bad request

      else if (responseError.code == 187) {

        responseCode = 400;

      }

      // Need to escalate to 400+ or the server will spit back a 500 proxy error... not sure what that's about

      res.status(responseCode).send({ message: responseError.message });

    } catch (error) {

      console.log('Something went wrong with line 89 probably...', error);

    }

  }

});


module.exports = proxyRouter;
