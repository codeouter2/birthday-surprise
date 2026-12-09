const admin = require('firebase-admin');

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Usage: npm run grant-admin -- admin@example.com');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  projectId: 'quicks-surprise'
});

async function grantAdminRole() {
  try {
    const user = await admin.auth().getUserByEmail(email);
    await admin.auth().setCustomUserClaims(user.uid, {
      ...user.customClaims,
      admin: true
    });
    console.log(`Granted admin access to ${user.email} (${user.uid}).`);
    console.log('Sign out and sign back in to refresh the account token.');
  } catch (error) {
    console.error(error.message || 'Could not grant admin access.');
    process.exitCode = 1;
  } finally {
    await admin.app().delete();
  }
}

grantAdminRole();
