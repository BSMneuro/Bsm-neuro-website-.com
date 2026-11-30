/**
 * ============================================================================
 * BSM NEURO REHABILITATION & HEALTHCARE - GOOGLE MEET LINK GENERATOR & MANAGER
 * ============================================================================
 * 
 * WHAT THIS SCRIPT DOES:
 * 1. Reads your Google Cloud OAuth2 credentials (credential.json or credentials.json).
 * 2. Authenticates your hospital Google account (vikashphysio@gmail.com) via OAuth2:
 *    - Reuses saved token.json if already valid or refreshes it automatically.
 *    - If new login is needed, launches the Google OAuth consent flow in your browser.
 *    - Uses a local loopback server with a manual copy-paste fallback prompt for 100% reliability.
 * 3. Uses the Google Calendar API (v3) with conferenceDataVersion=1 to provision
 *    official, permanent Google Meet consultation rooms (format: https://meet.google.com/xxx-yyyy-zzz).
 * 4. Automatically creates dedicated permanent rooms for all 8 hospital doctors.
 * 5. Synchronizes and updates the real Google Meet codes into:
 *    - `src/data/content.ts` (Frontend permanentMeetCode for each doctor)
 *    - `backend/src/services/googleMeetService.js` (Backend API doctor registry)
 *    - `generated_doctor_meet_links.json` (Permanent reference export)
 * 6. Stores the authorization in `token.json` so you never have to sign in again.
 *
 * USAGE:
 *   node scripts/googleMeetManager.js
 *   or
 *   npm run meet:generate
 * ============================================================================
 */

import { google } from 'googleapis';
import http from 'http';
import fs from 'fs';
import path from 'path';
import url from 'url';
import { exec } from 'child_process';
import readline from 'readline';

// 8 Hospital Doctors requiring permanent Google Meet rooms
const DOCTORS = [
  { id: 'dr-vikash-saini', name: 'Dr. Vikash Saini (PT)', role: 'Founder & Chief Neuro-Physiotherapist' },
  { id: 'dr-anil-choudhary', name: 'Dr. Anil Choudhary (PT)', role: 'Senior Consultant - Sports & Orthopedic Rehab' },
  { id: 'dr-vijesh-sharma', name: 'Dr. Vijesh Sharma (PT)', role: 'Senior Neuro Physiotherapist (CNDT & CDN)' },
  { id: 'dr-shivani-gupta', name: 'Dr. Shivani Gupta (PT)', role: 'Pediatric Rehabilitation & Autism Lead' },
  { id: 'dr-ashok-bagadiya', name: 'Dr. Ashok Bagadiya (PT)', role: 'Clinical Neuro-Physiotherapist (Pediatric & CTEV)' },
  { id: 'dr-krishan-raj-yadav', name: 'Dr. Krishan Raj Yadav (PT)', role: 'Lead Movement & Paralysis Recovery Therapist' },
  { id: 'dr-sangeeta-saini', name: 'Dr. Sangeeta Saini (PT)', role: 'Senior Geriatric & Women\'s Health Specialist' },
  { id: 'mrs-anita-saini', name: 'Mrs. Anita Saini', role: 'Director of Administration & Patient Care' }
];

// Clean scope required for generating permanent Meet links via Calendar events
const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

const PROJECT_ROOT = process.cwd();
const TOKEN_PATH = path.join(PROJECT_ROOT, 'token.json');
const EXPORT_JSON_PATH = path.join(PROJECT_ROOT, 'generated_doctor_meet_links.json');
const FRONTEND_CONTENT_PATH = path.join(PROJECT_ROOT, 'src', 'data', 'content.ts');
const BACKEND_SERVICE_PATH = path.join(PROJECT_ROOT, 'backend', 'src', 'services', 'googleMeetService.js');

/**
 * 1. Find and load OAuth client credentials from credential.json or credentials.json
 */
function loadClientSecrets() {
  const possibleFiles = ['credential.json', 'credentials.json'];
  for (const filename of possibleFiles) {
    const fullPath = path.join(PROJECT_ROOT, filename);
    if (fs.existsSync(fullPath)) {
      try {
        const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        const config = raw.installed || raw.web;
        if (config && config.client_id && config.client_secret) {
          return { config, filename };
        }
      } catch (err) {
        console.warn(`  ⚠️ Could not parse ${filename}: ${err.message}`);
      }
    }
  }
  throw new Error(
    'No valid credential.json found! Please ensure your Google Cloud OAuth credentials file is saved as credential.json in the project root.'
  );
}

/**
 * Open URL in default system browser across OSes
 */
function openBrowser(targetUrl) {
  const start = process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  exec(`${start} "${targetUrl}"`, () => {});
}

/**
 * Find an available local port
 */
async function findAvailablePort(startPort = 8085) {
  return new Promise((resolve) => {
    const srv = http.createServer();
    srv.listen(startPort, '127.0.0.1', () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
    srv.on('error', () => {
      // If port is occupied, try next one
      resolve(findAvailablePort(startPort + 1));
    });
  });
}

/**
 * 2. Authenticate and obtain Google OAuth2 Client
 */
async function getAuthenticatedClient() {
  const { config, filename } = loadClientSecrets();
  console.log(`\n📋 Loaded OAuth configuration from: ${filename}`);
  console.log(`   Client ID: ${config.client_id.substring(0, 24)}...`);

  // Check if token.json already exists
  if (fs.existsSync(TOKEN_PATH)) {
    try {
      const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
      const oauth2Client = new google.auth.OAuth2(
        config.client_id,
        config.client_secret,
        'http://localhost:8085'
      );
      oauth2Client.setCredentials(token);

      // Verify token freshness / refresh if needed
      const isExpired = token.expiry_date && token.expiry_date < Date.now() + 60000;
      if (!isExpired) {
        console.log('✅ Using existing active token from token.json');
        return oauth2Client;
      }

      if (token.refresh_token) {
        console.log('🔄 Refreshing expired Google OAuth token...');
        const refreshed = await oauth2Client.refreshAccessToken();
        oauth2Client.setCredentials(refreshed.credentials);
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(refreshed.credentials, null, 2));
        console.log('✅ Token successfully refreshed!');
        return oauth2Client;
      }
    } catch (err) {
      console.warn('⚠️ Saved token was invalid or expired. Re-authorizing...');
    }
  }

  // Need new authentication
  const port = await findAvailablePort(8085);
  const redirectUri = `http://localhost:${port}`;

  const oauth2Client = new google.auth.OAuth2(
    config.client_id,
    config.client_secret,
    redirectUri
  );

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: SCOPES,
    prompt: 'consent'
  });

  console.log('\n=================================================================');
  console.log('🔑 STEP 1: Google Account Authorization');
  console.log('=================================================================');
  console.log('Opening your browser to authenticate with your hospital Google account:');
  console.log('👉 vikashphysio@gmail.com\n');
  console.log(`Direct Authorization URL:\n${authUrl}\n`);

  openBrowser(authUrl);

  const authCode = await new Promise((resolve, reject) => {
    let resolved = false;

    // Start local loopback HTTP server to catch redirect callback
    const server = http.createServer((req, res) => {
      try {
        const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const code = parsed.searchParams.get('code');
        const error = parsed.searchParams.get('error');
        if (code) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`
            <html>
              <head><title>BSM - Connected</title></head>
              <body style="font-family:Segoe UI, sans-serif; text-align:center; padding:50px; background:#f0fdf4;">
                <h1 style="color:#15803d; font-size:28px;">&#10004; Google Authentication Successful!</h1>
                <p style="color:#166534; font-size:16px;">
                  Your hospital Google account is connected. You can close this tab now.<br/>
                  Returning to terminal to generate permanent Google Meet consultation rooms...
                </p>
              </body>
            </html>
          `);
          if (!resolved) {
            resolved = true;
            server.close();
            resolve(code);
          }
        } else if (error) {
          res.writeHead(400, { 'Content-Type': 'text/plain' });
          res.end(`Authentication error: ${error}`);
          if (!resolved) {
            resolved = true;
            server.close();
            reject(new Error(`OAuth error: ${error}`));
          }
        }
      } catch (e) {
        // Ignore handler error
      }
    });

    server.listen(port, '127.0.0.1');

    // Readline fallback: user can also paste redirect URL or code directly
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    console.log(`🎧 Listening on ${redirectUri} for browser callback...`);
    console.log('💡 TIP: If the browser shows an error or doesn\'t redirect,');
    console.log('   copy the FULL redirected URL or code from your browser and paste it here:');
    
    rl.question('Paste Code or URL (press Enter once done): ', (userInput) => {
      rl.close();
      if (!resolved && userInput.trim()) {
        resolved = true;
        try { server.close(); } catch (_) {}
        const trimmed = userInput.trim();
        let extractedCode = trimmed;
        if (trimmed.includes('code=')) {
          const matched = trimmed.match(/[?&]code=([^&]+)/);
          if (matched && matched[1]) {
            extractedCode = decodeURIComponent(matched[1]);
          }
        }
        resolve(extractedCode);
      }
    });
  });

  console.log('🔄 Exchanging authorization code for API tokens...');
  const { tokens } = await oauth2Client.getToken(authCode);
  oauth2Client.setCredentials(tokens);

  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  console.log(`💾 Saved persistent credentials to ${TOKEN_PATH}`);
  return oauth2Client;
}

/**
 * 3. Generate permanent Google Meet rooms using Google Calendar API
 */
async function generatePermanentMeetRooms(authClient) {
  const calendar = google.calendar({ version: 'v3', auth: authClient });

  console.log('\n=================================================================');
  console.log('🎥 STEP 2: Generating Permanent Google Meet Rooms');
  console.log('=================================================================');
  console.log(`Creating dedicated permanent rooms for all ${DOCTORS.length} doctors...\n`);

  const results = {};

  for (const doc of DOCTORS) {
    process.stdout.write(`⏳ Provisioning room for ${doc.name.padEnd(32)} `);
    try {
      const now = new Date();
      const endTime = new Date(now.getTime() + 60 * 60 * 1000);

      // Create a long-standing recurring event with Hangouts Meet conference
      const eventPayload = {
        summary: `BSM Telehealth OPD Room - ${doc.name}`,
        description: `Dedicated permanent telehealth consultation room for ${doc.name} (${doc.role}).\nBSM Neuro Rehabilitation & Healthcare, Jaipur.\nPatient consults and follow-ups.`,
        start: {
          dateTime: now.toISOString(),
          timeZone: 'Asia/Kolkata'
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: 'Asia/Kolkata'
        },
        recurrence: ['RRULE:FREQ=DAILY;COUNT=3650'], // 10 years daily = permanent
        conferenceData: {
          createRequest: {
            requestId: `bsm-telehealth-${doc.id}-${Date.now()}`,
            conferenceSolutionKey: {
              type: 'hangoutsMeet'
            }
          }
        }
      };

      const res = await calendar.events.insert({
        calendarId: 'primary',
        conferenceDataVersion: 1,
        requestBody: eventPayload
      });

      let meetLink = res.data.hangoutLink;
      if (!meetLink && res.data.conferenceData && res.data.conferenceData.entryPoints) {
        const videoPoint = res.data.conferenceData.entryPoints.find(ep => ep.entryPointType === 'video');
        if (videoPoint) meetLink = videoPoint.uri;
      }

      if (!meetLink) {
        throw new Error('Google did not return a hangoutLink for event: ' + res.data.id);
      }

      // Extract the 10-character meet code (e.g. xxx-yyyy-zzz)
      const meetCode = meetLink.replace(/^https:\/\/meet\.google\.com\//, '').trim();

      results[doc.id] = {
        id: doc.id,
        name: doc.name,
        role: doc.role,
        meetCode: meetCode,
        meetLink: meetLink,
        eventId: res.data.id,
        createdAt: new Date().toISOString()
      };

      console.log(`✅ [${meetCode}]`);
    } catch (err) {
      console.log(`❌ FAILED`);
      console.error(`   Error details: ${err.message}`);
      if (err.message && err.message.includes('Calendar API')) {
        console.error(`\n🚨 IMPORTANT: The Google Calendar API is not enabled in your Google Cloud project!`);
        console.error(`👉 Enable it here with 1 click:`);
        console.error(`   https://console.cloud.google.com/apis/library/calendar-json.googleapis.com?project=bsm-neuro-website\n`);
      }
      throw err;
    }
  }

  return results;
}

/**
 * 4. Update src/data/content.ts with the real generated meet codes
 */
function updateFrontendContent(meetData) {
  if (!fs.existsSync(FRONTEND_CONTENT_PATH)) {
    console.warn(`⚠️ Frontend content file not found at: ${FRONTEND_CONTENT_PATH}`);
    return;
  }

  let content = fs.readFileSync(FRONTEND_CONTENT_PATH, 'utf8');
  let updatedCount = 0;

  for (const [docId, data] of Object.entries(meetData)) {
    // Find doctor block by id and replace their permanentMeetCode
    const idRegex = new RegExp(`(id:\\s*'${docId}',[\\s\\S]*?permanentMeetCode:\\s*')([^']+)(')`, 'm');
    if (idRegex.test(content)) {
      content = content.replace(idRegex, `$1${data.meetCode}$3`);
      updatedCount++;
    }
  }

  fs.writeFileSync(FRONTEND_CONTENT_PATH, content, 'utf8');
  console.log(`✅ Updated ${updatedCount} permanentMeetCode entries in ${FRONTEND_CONTENT_PATH}`);
}

/**
 * 5. Update backend/src/services/googleMeetService.js with real meet links
 */
function updateBackendService(meetData) {
  if (!fs.existsSync(BACKEND_SERVICE_PATH)) {
    console.warn(`⚠️ Backend service file not found at: ${BACKEND_SERVICE_PATH}`);
    return;
  }

  let code = fs.readFileSync(BACKEND_SERVICE_PATH, 'utf8');

  // Replace each doctor's meetCode and meetLink
  for (const [docId, data] of Object.entries(meetData)) {
    const blockRegex = new RegExp(`('${docId}':\\s*\\{[\\s\\S]*?meetCode:\\s*')([^']+)('[\\s\\S]*?meetLink:\\s*')([^']+)(')`, 'm');
    if (blockRegex.test(code)) {
      code = code.replace(blockRegex, `$1${data.meetCode}$3${data.meetLink}$5`);
    }
  }

  fs.writeFileSync(BACKEND_SERVICE_PATH, code, 'utf8');
  console.log(`✅ Updated DOCTOR_MEET_LINKS registry in ${BACKEND_SERVICE_PATH}`);
}

/**
 * Main Controller
 */
async function main() {
  console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║         BSM NEURO REHABILITATION & HEALTHCARE, JAIPUR             ║
║            Permanent Google Meet Provisioning Utility             ║
╚═══════════════════════════════════════════════════════════════════╝
`);

  try {
    // 1. OAuth2 Authentication
    const authClient = await getAuthenticatedClient();

    // 2. Provision Meet Links via Google Calendar API
    const meetData = await generatePermanentMeetRooms(authClient);

    // 3. Save JSON master registry
    fs.writeFileSync(EXPORT_JSON_PATH, JSON.stringify(meetData, null, 2), 'utf8');
    console.log(`\n💾 Saved master meet registry to: ${EXPORT_JSON_PATH}`);

    // 4. Update Frontend & Backend
    console.log('\n=================================================================');
    console.log('🔄 STEP 3: Synchronizing Codebase');
    console.log('=================================================================');
    updateFrontendContent(meetData);
    updateBackendService(meetData);

    // 5. Display Summary Table
    console.log('\n=================================================================');
    console.log('🎉 SUCCESS! All Permanent Google Meet Links Provisioned:');
    console.log('=================================================================');
    console.table(
      Object.values(meetData).map(d => ({
        Doctor: d.name,
        Code: d.meetCode,
        'Join URL': d.meetLink
      }))
    );
    console.log('\nAll patient video consultation bookings will now directly connect');
    console.log('to these permanent, official hospital Google Meet rooms!\n');

    process.exit(0);
  } catch (err) {
    console.error('\n❌ Error occurred during Meet provisioning:');
    console.error(err.message || err);
    process.exit(1);
  }
}

main();

