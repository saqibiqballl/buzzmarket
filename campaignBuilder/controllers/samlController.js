const fs = require('fs');
const path = require('path');
const samlify = require('samlify');
const { promisify } = require('util');

const readFileAsync = promisify(fs.readFile);

// Load IdP certificate and private key
const loadCerts = async () => {
    try {
        const idpKey = await readFileAsync(process.env.SAML_IDP_KEY, 'utf8');
        const idpCert = await readFileAsync(process.env.SAML_IDP_CERT, 'utf8');
        const spCert = await readFileAsync(process.env.SAML_SP_CERT, 'utf8');
        return { idpKey, idpCert, spCert };
    } catch (error) {
        console.error('Error loading SAML certificates:', error);
        throw error;
    }
};

// Initialize SAML IdP and SP configurations
const initSaml = async () => {
    try {
        const { idpKey, idpCert, spCert } = await loadCerts();

        // Configure Identity Provider
        const idpConfig = {
            entityID: process.env.SAML_IDP_ENTITY_ID,
            signingCert: idpCert,
            privateKey: idpKey,
            singleSignOnService: [{
                Binding: 'urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect',
                Location: process.env.SAML_IDP_SINGLE_SIGNON
            }, {
                Binding: 'urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST',
                Location: process.env.SAML_IDP_SINGLE_SIGNON
            }],
            singleLogoutService: [{
                Binding: 'urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect',
                Location: process.env.SAML_IDP_SINGLE_LOGOUT
            }, {
                Binding: 'urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST',
                Location: process.env.SAML_IDP_SINGLE_LOGOUT
            }]
        };

        // Configure Service Provider (Mautic)
        const spConfig = {
            entityID: process.env.SAML_SP_ENTITY_ID,
            assertionConsumerService: [{
                Binding: 'urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST',
                Location: process.env.SAML_SP_ACS
            }],
            signingCert: spCert
        };

        const idp = samlify.IdentityProvider(idpConfig);
        const sp = samlify.ServiceProvider(spConfig);

        return { idp, sp };
    } catch (error) {
        console.error('Error initializing SAML:', error);
        throw error;
    }
};

// Get IDP metadata
exports.getMetadata = async (req, res) => {
    try {
        const { idp } = await initSaml();
        const metadata = idp.getMetadata();

        // Ensure proper XML content type
        res.header('Content-Type', 'application/xml').send(metadata);
    } catch (error) {
        console.error('Error generating metadata:', error);
        res.status(500).send('Error generating SAML metadata');
    }
};

// Handle SSO request
exports.handleSSORequest = async (req, res) => {
    try {
        const { idp, sp } = await initSaml();

        // Parse the SAML request from SP
        const { extract } = await sp.parseLoginRequest(req);

        // In a real application, you would check if the user is authenticated
        // For this implementation, we're auto-authenticating

        // User attributes to include in SAML response
        const userAttrs = {
            EmailAddress: 'admin@marketbuzz.com',  
            FirstName: 'Marketbuzz',               
            LastName: 'Admin'
        };

        // Generate and send SAML response
        const { id, context } = await idp.createLoginResponse(
            sp,
            extract,
            'post',
            userAttrs
        );

        // Render an auto-submit form to send the response to the SP
        const formBody = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>SAML Authentication</title>
          </head>
          <body onload="document.forms[0].submit()">
            <form method="post" action="${process.env.SAML_SP_ACS}">
              <input type="hidden" name="SAMLResponse" value="${context}" />
              <input type="hidden" name="RelayState" value="${extract.relayState || ''}" />
              <noscript>
                <button type="submit">Continue to Mautic</button>
              </noscript>
            </form>
          </body>
        </html>`;

        res.send(formBody);
    } catch (error) {
        console.error('Error handling SSO request:', error);
        res.status(500).send('Error processing SAML authentication');
    }
};

// Handle SAML callback (if needed)
exports.handleCallback = (req, res) => {
    // This endpoint may not be necessary for IdP but included for completeness
    console.log('Received SAML callback:', req.body);
    res.status(200).send('SAML callback processed');
};

// Handle SAML logout
exports.handleLogout = async (req, res) => {
    try {
        const { idp, sp } = await initSaml();

        // Parse logout request
        const { extract } = await sp.parseLogoutRequest(req);

        // Generate logout response
        const { context } = await idp.createLogoutResponse(sp, extract, 'redirect');

        // Redirect to the SP with the logout response
        res.redirect(context);
    } catch (error) {
        console.error('Error handling logout request:', error);
        res.status(500).send('Error processing SAML logout');
    }
};
