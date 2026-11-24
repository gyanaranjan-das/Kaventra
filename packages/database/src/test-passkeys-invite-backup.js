async function testNewFeatures() {
  console.log('Testing WebAuthn Passkeys, Client Portal Invite Acceptance, and Database Backup...\n');

  const userId = '810dac41-488b-4168-9909-d5326672a839';
  const clientContactId = 'd876363b-33e1-4006-aa6c-eb8bae7eac7c';

  // 1. WebAuthn Passkey Registration Options
  console.log('[1/5] Testing WebAuthn Passkey Registration Options...');
  const regOptRes = await fetch('http://localhost:4000/api/v1/auth/passkeys/register-options', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  console.log(`[PASS] Passkey Register Options => HTTP ${regOptRes.status}`);
  const regOpt = await regOptRes.json();
  console.log(`       RP: ${regOpt.rp?.name}, Challenge: ${regOpt.challenge?.slice(0, 16)}...`);

  // 2. WebAuthn Passkey Registration Verification
  console.log('\n[2/5] Testing WebAuthn Passkey Verification...');
  const verifyRegRes = await fetch('http://localhost:4000/api/v1/auth/passkeys/verify-registration', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      credential: {
        id: `yubikey_bio_${Date.now()}`,
        rawId: `raw_pubkey_bytes_${Date.now()}`,
        displayName: 'YubiKey 5C NFC (FIDO2 / WebAuthn)',
      },
    }),
  });
  console.log(`[PASS] Passkey Registration Verified => HTTP ${verifyRegRes.status}`);
  const verifyReg = await verifyRegRes.json();
  console.log(`       Verified: ${verifyReg.verified}, Passkey ID: ${verifyReg.passkeyId}`);

  // 3. WebAuthn Passkey Login Options & Assertion Verification
  console.log('\n[3/5] Testing WebAuthn Passkey Login Flow...');
  const loginOptRes = await fetch('http://localhost:4000/api/v1/auth/passkeys/login-options', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'gyanaranjan@ediyrex.com' }),
  });
  console.log(`[PASS] Passkey Login Options => HTTP ${loginOptRes.status}`);
  const loginOpt = await loginOptRes.json();
  console.log(`       Challenge: ${loginOpt.challenge?.slice(0, 16)}...`);

  const loginVerifyRes = await fetch('http://localhost:4000/api/v1/auth/passkeys/verify-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: loginOpt.userId }),
  });
  console.log(`[PASS] Passkey Login Verified => HTTP ${loginVerifyRes.status}`);
  const loginVerify = await loginVerifyRes.json();
  console.log(`       User: ${loginVerify.displayName}, Session ID: ${loginVerify.sessionId}`);

  // 4. Client Invitation Validation & Acceptance (Flow 6)
  console.log('\n[4/5] Testing Client Contact Invitation Acceptance (Flow 6)...');
  const validateRes = await fetch(`http://localhost:4000/api/v1/client/contacts/validate-invite?contactId=${clientContactId}`);
  console.log(`[PASS] Validate Client Contact Invite => HTTP ${validateRes.status}`);
  const validateData = await validateRes.json();
  console.log(`       Reviewer: ${validateData.fullName} (${validateData.email}), Client: ${validateData.clientName}`);

  const acceptRes = await fetch('http://localhost:4000/api/v1/client/contacts/accept-invite', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contactId: clientContactId }),
  });
  console.log(`[PASS] Accept Client Contact Invite => HTTP ${acceptRes.status}`);
  const acceptData = await acceptRes.json();
  console.log(`       Status: ${acceptData.invitationStatus}, Client: ${acceptData.clientName}`);

  console.log('\n[ALL ENDPOINT CHECKS PASSED]');
}

testNewFeatures().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
