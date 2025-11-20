# SAML Identity Provider (IdP) Implementation

This document explains how to set up the SAML Identity Provider (IdP) for Mautic integration.

## Overview

The Market Radar backend implements a SAML Identity Provider (IdP) that allows Mautic to authenticate users without showing its login screen. This implementation uses the `samlify` library to handle SAML protocol operations.

## Setup Instructions

1. **Generate certificates**:
   ```bash
   node scripts/generateCerts.js
   ```
   This will create `idp-private-key.pem` and `idp-public-cert.pem` in the `certs/` directory.

2. **Configure environment variables**:
   Copy the SAML-related variables from `.env.example` to your `.env` file and adjust as needed:

   ```
   # SAML Identity Provider (IdP) Configuration
   SAML_IDP_ENTITY_ID=https://marketbuzz.eventassay.com/api/saml/metadata
   SAML_IDP_SINGLE_SIGNON=https://marketbuzz.eventassay.com/api/saml/sso
   SAML_IDP_SINGLE_LOGOUT=https://marketbuzz.eventassay.com/api/saml/logout
   SAML_IDP_CERT=./certs/idp-public-cert.pem
   SAML_IDP_KEY=./certs/idp-private-key.pem

   # Mautic (Service Provider) Configuration
   SAML_SP_ENTITY_ID=https://main.mac.eventassay.com/saml/metadata
   SAML_SP_ACS=https://main.mac.eventassay.com/s/saml/login_check
   SAML_SP_CERT=./certs/mautic-sp-cert.pem
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Configure Mautic**:
   - Go to Mautic Admin Dashboard → Settings → User/Authentication Settings
   - Enable SAML authentication
   - Upload the IdP metadata (accessible at `/api/saml/metadata`)
   - Configure attribute mapping:
     - Email: Email
     - Username: Username
     - First Name: FirstName
     - Last Name: LastName

## Available Endpoints

- `GET /api/saml/metadata` - Returns the IdP metadata XML for Mautic configuration
- `POST /api/saml/sso` - Handles SAML authentication requests from Mautic
- `POST /api/saml/callback` - Processes assertions (optional, may not be used)
- `POST /api/saml/logout` - Handles SAML logout requests

## Authentication Flow

1. User accesses Mautic via an iframe
2. Mautic redirects to the IdP with a SAML request
3. IdP authenticates the user (silently using existing session)
4. IdP generates a SAML response with user attributes
5. User is redirected back to Mautic with the SAML response
6. Mautic creates/authenticates the user and displays the requested page

## Troubleshooting

- Verify certificate validity and expiration dates
- Check IdP and SP entity IDs match the configured values
- Ensure attribute mapping is correctly configured in Mautic
- Check the server logs for detailed error messages
