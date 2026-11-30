/**
 * backend/src/scripts/generateDoctorMeets.js
 * Creates recurring Google Calendar meetings with Google Meet video conference rooms
 * for each doctor using your OAuth Desktop credentials.
 * 
 * Usage: node src/scripts/generateDoctorMeets.js
 */
import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import url from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CREDENTIALS_PATH = path.resolve(__dirname, '../../credentials.json');
const TOKEN_PATH = path.resolve(__dirname, '../../token.json');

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

async function main() {
  if (!fs.existsSync(CREDENTIALS_PATH)) {
    console.error(`❌ credentials.json not found at: ${CREDENTIALS_PATH}`);
    process.exit(1);
  }

  const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf-8'));
  const creds = credentials.installed || credentials.web;
  const { client_id, client_secret } = creds;

  const redirectUri = 'http://localhost:3000/oauth2callback';
  const oauth2Client = new google.auth.OAuth2(client_id, client_secret, redirectUri);

  const scopes = ['https://www.googleapis.com/auth/calendar.events'];

  // Check for existing valid token
  let token = null;
  if (fs.existsSync(TOKEN_PATH)) {
    try {
      const raw = fs.readFileSync(TOKEN_PATH, 'utf-8');
      if (raw && raw.trim() !== '{}') {
        token = JSON.parse(raw);
      }
    } catch (e) {}
  }

  if (!token || !token.access_token) {
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });

    console.log('\n======================================================');
    console.log('🔗 AUTHORIZE GOOGLE CALENDAR & MEET');
    console.log('======================================================');
    console.log('Open this URL in your browser to sign in:');
    console.log('\n' + authUrl + '\n');
    console.log('Waiting for authorization callback on port 3000...');

    token = await new Promise((resolve, reject) => {
      const server = http.createServer(async (req, res) => {
        try {
          if (req.url.startsWith('/oauth2callback')) {
            const parsed = url.parse(req.url, true);
            const code = parsed.query.code;
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end('<h1>Authentication successful!</h1><p>You can close this tab now and check your terminal.</p>');
            server.close();

            const { tokens } = await oauth2Client.getToken(code);
            resolve(tokens);
          }
        } catch (err) {
          reject(err);
        }
      }).listen(3000);
    });

    fs.writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2));
    console.log('✅ Access token saved to token.json');
  }

  oauth2Client.setCredentials(token);
  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

  console.log('\n🚀 Creating Google Meet rooms for 8 Doctors...');
  const results = {};

  for (const doc of DOCTORS) {
    try {
      const event = {
        summary: `BSM Telehealth Consultation Room — ${doc.name}`,
        description: `Dedicated Virtual Consultation Room for ${doc.name} (${doc.role}) at BSM Neuro Rehabilitation & Healthcare, Jaipur.`,
        start: {
          dateTime: new Date(Date.now() + 3600000).toISOString(),
          timeZone: 'Asia/Kolkata'
        },
        end: {
          dateTime: new Date(Date.now() + 7200000).toISOString(),
          timeZone: 'Asia/Kolkata'
        },
        recurrence: ['RRULE:FREQ=DAILY'],
        conferenceData: {
          createRequest: {
            requestId: `bsm-${doc.id}-${Date.now()}`,
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        }
      };

      const res = await calendar.events.insert({
        calendarId: 'primary',
        conferenceDataVersion: 1,
        requestBody: event
      });

      const meetLink = res.data.hangoutLink || res.data.conferenceData?.entryPoints?.[0]?.uri;
      const meetCode = meetLink ? meetLink.split('/').pop() : 'pending';

      results[doc.id] = {
        name: doc.name,
        role: doc.role,
        meetCode,
        meetLink,
        eventId: res.data.id
      };

      console.log(`✅ [${doc.name}] -> ${meetLink}`);
    } catch (docErr) {
      console.error(`⚠️ Failed to create meet for ${doc.name}:`, docErr.message);
    }
  }

  const outputPath = path.resolve(__dirname, '../../generated_doctor_meet_links.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n🎉 All done! Saved links to: ${outputPath}`);
}

main().catch(console.error);
