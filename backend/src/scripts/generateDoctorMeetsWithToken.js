/**
 * backend/src/scripts/generateDoctorMeetsWithToken.js
 * Automatically creates permanent Google Meet rooms using the existing valid refresh/access token.
 */
import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CREDENTIALS_PATH = path.resolve(__dirname, '../../credentials.json');
const TOKEN_PATH = path.resolve(__dirname, '../../token.json');

const DOCTORS = [
  { id: 'dr-anil-choudhary', name: 'Dr. Anil Chaudhary (PT)', role: 'Senior Consultant – Sports Physiotherapy' },
  { id: 'dr-vikash-saini', name: 'Dr. Vikas Saini (PT)', role: 'Senior Consultant – Neurophysiotherapy' },
  { id: 'dr-sandeep-sharma', name: 'Dr. Sandeep Sharma (PT)', role: 'Senior Consultant – Pediatric Physiotherapy' },
  { id: 'mrs-anita-saini', name: 'Mrs. Anita Saini', role: 'Director At BSM and Mamatva Centre' },
  { id: 'dr-vijesh-sharma', name: 'Dr. Vijesh Sharma (PT)', role: 'Senior Neuro Physiotherapist (CNDT & CDN)' },
  { id: 'dr-shivani-gupta', name: 'Dr. Shivani Gupta (PT)', role: 'Pediatric Rehabilitation & Autism Lead' },
  { id: 'dr-ashok-bagadiya', name: 'Dr. Ashok Bagadiya (PT)', role: 'Clinical Neuro-Physiotherapist' },
  { id: 'dr-krishan-raj-yadav', name: 'Dr. Krishan Raj Yadav (PT)', role: 'Lead Movement & Paralysis Recovery Therapist' },
  { id: 'dr-sangeeta-saini', name: 'Dr. Sangeeta Saini (PT)', role: 'Senior Geriatric & Women\'s Health Specialist' }
];

async function run() {
  const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf-8'));
  const creds = credentials.installed || credentials.web;
  const { client_id, client_secret } = creds;

  const token = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf-8'));

  const oauth2Client = new google.auth.OAuth2(client_id, client_secret, 'http://localhost');
  oauth2Client.setCredentials(token);

  const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
  const results = {};

  console.log('🚀 Creating permanent Google Meet calendar events for all doctors...\n');

  for (const doc of DOCTORS) {
    try {
      const event = {
        summary: `BSM Telehealth Room — ${doc.name}`,
        description: `Permanent Google Meet consultation space for ${doc.name} (${doc.role}) at BSM Neuro Rehabilitation & Healthcare, Jaipur. Never expires.`,
        start: {
          dateTime: '2026-01-01T08:00:00+05:30',
          timeZone: 'Asia/Kolkata'
        },
        end: {
          dateTime: '2026-01-01T20:00:00+05:30',
          timeZone: 'Asia/Kolkata'
        },
        recurrence: ['RRULE:FREQ=DAILY'], // Infinite daily recurrence makes the link permanently active
        conferenceData: {
          createRequest: {
            requestId: `bsm-perm-${doc.id}-${Date.now()}`,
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
        id: doc.id,
        name: doc.name,
        role: doc.role,
        meetCode,
        meetLink,
        eventId: res.data.id,
        createdAt: new Date().toISOString()
      };

      console.log(`✅ [${doc.name}] -> ${meetLink}`);
    } catch (err) {
      console.error(`⚠️ Error creating meet for ${doc.name}:`, err.message);
    }
  }

  const outputPath = path.resolve(__dirname, '../../generated_doctor_meet_links.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n🎉 Saved permanent meet links to ${outputPath}`);
}

run().catch(console.error);
