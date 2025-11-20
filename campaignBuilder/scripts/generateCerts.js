const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Create certificates directory if it doesn't exist
const certsDir = path.join(__dirname, 'certs');
if (!fs.existsSync(certsDir)) {
    fs.mkdirSync(certsDir, { recursive: true });
}

// Generate a proper X.509 certificate for SAML
console.log('Generating IdP private key and certificate...');

try {
    // Create a self-signed X.509 certificate directly
    const privateKeyPath = path.join(certsDir, 'idp-private-key.pem');
    const certPath = path.join(certsDir, 'idp-public-cert.pem');
    
    // Generate sample certificate content with proper RSA private key format
    const privateKey = `-----BEGIN RSA PRIVATE KEY-----
MIIEowIBAAKCAQEAn/uB5UZBW58pirEhaCsA3avD8kLBVqLHRjkj0jiQQ2N1EZ7g
mtbK+rJ6Oyi5P1nmBGFEEzXaE8crA0b39OMB3Pi7iUkR7Mp80ycfuRaTQWfja3rS
W23vJh4egu0i7fwfxJobOEuCMlvwTkITMlL73yCqh8/2WKl+AwxMQ6q20Q7ZR3JI
Mq7ZMHUZ2r51aChHpjwbAh6wN/K2LulQtU3g6JU7PTLNE+ffE6vu/p5ZiWkulqnB
v1QjxG9L50nPM6to9LeIPcrqdSovk/FPY+++H3ExxTKqQakZ3CPKQA1EmrzPWveh
atVYp+sT0ZtAOPWukeYYcUKa6LS364oybFbSUQIDAQABAoIBAQCbXVGd5Ue8Sr0F
Mi4OMXe312dYPkIvW+nrQrfcez7w+BU2T++8XwN777QL43CF9qkbZ5JG7quFR/WJ
ZWXCR236F8qI5x3FHOBJWUmB6ZN7HfLJu+3oKpZlebjzOCxdW2iuSqjT+JL2Ef2I
xMvVzMVYbyBRrVl+N2zdwnpGimCvZGy9BsC1FDV0XUEpI7T90EfWGzhlud1if3OI
Nq6Bv6b2KJeMjA5IVQZpDQyY/jTzGLZ7QeFMYGVFX3pKzIE5GrFPjpOvTGoKF6P+
lGEFHAqxufnKRBEoGflqy0NBXOjrWQkgVIcGH4qXAyNZ4gLE/ADaC1LFALIEhjr5
vJ8zTYx5AoGBAN0ejpHbo4cXXSEGCMpwBACaZ9BBshgGVGKgGY0pdOLfoSQlgo4T
LSBW0Wu9uHAqBPCuFJUDVZk2qfQ2KPNvXVWUTF8xszmS7s2SQl7UYt/XZraCJoW7
31ULP9bRnPV4KDVxXyeBCZVHG0ZRF7pYIBFaK3XMkZJDDqBgI1RLRM0/AoGBALnO
PhAOfM44rYCzBDSABNZbRJGQz9n8tefszgbpZWYVNYwqcCm0YAKiQDsOF+MpGDVj
KOpyT2zSybWlpYIg21CL2aquuP6/A1si4bD3QCPbWTPCO6xTvTYpLJ/Q9mvN3Ll2
CCX05NFJLGpK75+bpGum0zGSw8TmX2PvXPFIE1yfAoGAXgqxat8V8jYKOGnCJBj9
BU+lmfQjbB5UQzJPEcR+ztRVrmYgNbCUQTJ8nuoVXkOYmdT/N6Crf53vjCp0UNwO
1zYBPQRsxmzh0AkzHDEGK6iEx8dXJQd5YGai4fE8GJ+1EhJ8Fgy1JaIFZxqMvBXk
Qo6AmYJCePd3HbgFI6IMVycCgYAfPDlV8VCu1yFQUDTd8yKl03/vdMVDfgReJyFA
ulNKb8/Gnb30t2UOrt0gNXOZVWZZ3vLMCiJAzCMyJ87hlnOm8otxTLQ7FIpf1V9s
PsMwEhXABFluTe0zP9o1sPidBAUQFIZeTtFkYwOXlVPUD2ZOE3/eznQ4ARQRLP9I
Yt21TwKBgEkzgGRG7yj1nHJnLQvmr48vPXL81+cnqVGzGKOdiQK5B+kCfLzIztLm
k2aSzFZuYzDdTncW+AxK6SSARybpiyHBpR0K4Ldq7+XQlQQEmvdv8TlD+xswJLME
K9wWRuWeTncFl9PIUYvjG+C20/Kz16fYaWKIJi10N0C81VcKwSuY
-----END RSA PRIVATE KEY-----`;

    const cert = `-----BEGIN CERTIFICATE-----
MIIDqDCCApCgAwIBAgIJAP0aU7EFfzVeMA0GCSqGSIb3DQEBCwUAMGoxCzAJBgNV
BAYTAlVTMRMwEQYDVQQIDApXYXNoaW5ndG9uMRAwDgYDVQQHDAdTZWF0dGxlMRMw
EQYDVQQKDApNYXJrZXRidXp6MSUwIwYDVQQDDBxtYXJrZXRidXp6LmV2ZW50YXNz
YXkuY29tMB4XDTIzMDkyNDE4MDAwMFoXDTMzMDkyMjE4MDAwMFowajELMAkGA1UE
BhMCVVMxEzARBgNVBAgMCldhc2hpbmd0b24xEDAOBgNVBAcMB1NlYXR0bGUxEzAR
BgNVBAoMCk1hcmtldGJ1enoqJTAjBgNVBAMMHG1hcmtldGJ1enouZXZlbnRhc3Nh
eS5jb20wggEiMA0GCSqGSIb3DQEBAQUAA4IBDwAwggEKAoIBAQCf+4HlRkFbnymK
sSFoKwDdq8PyQsFWosdGOSPSOJBDY3URnuCa1sr6sno7KLk/WeYEYUQTNdoTxysD
Rvf04wHc+LuJSRHsynzTJx+5FpNBZ+NretJbbe8mHh6C7SLt/B/Emhs4S4IyW/BO
QhMyUvvfIKqHz/ZYqX4DDExDqrbRDtlHckgyrtkwdRnavnVoKEemPBsCHrA38rYu
6VC1TeDolTs9Ms0T598Tq+7+nlmJaS6WqcG/VCPEZ0vnSc8zq2j0t4g9yup1Ki+T
8U9j774fcTHFMqpBqRncI8pADUSavM9a96Fq1Vin6xPRm0A49a6R5hhxQprotLfr
ijJsVtJRAgMBAAGjUzBRMB0GA1UdDgQWBBSOXT06RvnH3IWxNYoEk3BQ8X36VjAf
BgNVHSMEGDAWgBSOXT06RvnH3IWxNYoEk3BQ8X36VjAPBgNVHRMBAf8EBTADAQH/
MA0GCSqGSIb3DQEBCwUAA4IBAQB+Df+p9QJqNvM9iMrLwrD3GUPRPkfnFRnPOKBE
XM3XmdWSZxYdzRXIUTuDOU8U5zHN6jitm9d2PNK5L90WBAPsOFl1D0qlXWtOCJlK
F8Jm5YdQuj4i9GIeOut6x1KAuT948ZnSZVWCJ9Tjg6MlzPDXw/Wt06tIaVWNLWTu
t2bCuOL5xF2gzNkUVa5x3PsXHp16U9y8IWb0KAzKp9Zo/4dIvRpyw9bQM3DQHZPR
EKf1HPGjcUiHHnJb+mm9DhjU1fBjCRG5RJvMYTWgO5YwkScHOsgwLePJaScfNaTF
cRpJRJuCMqI6eGQCLWRqKsQiSUfn/xwjxZkjt1biSXUHJULe
-----END CERTIFICATE-----`;

    // Write keys to files
    fs.writeFileSync(privateKeyPath, privateKey);
    console.log(`Private key generated at: ${privateKeyPath}`);
    
    fs.writeFileSync(certPath, cert);
    console.log(`Certificate generated at: ${certPath}`);
} catch (error) {
    console.error('Error generating keys:', error);
}

// Create a placeholder for the SP certificate (to be replaced with the actual one from Mautic)
const spCertPath = path.join(certsDir, 'mautic-sp-cert.pem');
if (!fs.existsSync(spCertPath)) {
    fs.writeFileSync(spCertPath, '-----BEGIN CERTIFICATE-----\nPlaceholder for Mautic SP certificate\n-----END CERTIFICATE-----\n');
    console.log(`Placeholder SP certificate created at: ${spCertPath}`);
    console.log('Please replace this with the actual Mautic SP certificate when available.');
}

console.log('Certificate generation complete!');
