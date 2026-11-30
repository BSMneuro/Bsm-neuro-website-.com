import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Locate credentials.json or credential.json
const rootPath = path.resolve(__dirname, '../../');
const credCandidates = [
  path.join(rootPath, 'credentials.json'),
  path.join(rootPath, 'credential.json'),
  path.join(process.cwd(), 'credentials.json'),
  path.join(process.cwd(), 'credential.json')
];

let credentialsData = null;
let credentialsFilePath = null;

for (const p of credCandidates) {
  if (fs.existsSync(p)) {
    try {
      credentialsData = JSON.parse(fs.readFileSync(p, 'utf-8'));
      credentialsFilePath = p;
      break;
    } catch (err) {
      console.warn(`Failed reading credentials from ${p}`, err);
    }
  }
}

/**
 * Doctor permanent Google Meet registry.
 * Each doctor has a dedicated Google Meet room code & direct join link.
 */
export const DOCTOR_MEET_LINKS = {
  'dr-vikash-saini': {
    name: 'Dr. Vikas Saini (PT)',
    role: 'Senior Consultant – Neurophysiotherapy & Neurological Rehabilitation',
    meetCode: 'ccw-ijzj-snc',
    meetLink: 'https://meet.google.com/ccw-ijzj-snc',
    spaceName: 'spaces/BSM-Vikash-Saini-Neuro'
  },
  'dr-anil-choudhary': {
    name: 'Dr. Anil Chaudhary (PT)',
    role: 'Senior Consultant – Sports Physiotherapy & Injury Rehabilitation',
    meetCode: 'kej-khhb-you',
    meetLink: 'https://meet.google.com/kej-khhb-you',
    spaceName: 'spaces/BSM-Anil-Choudhary-Ortho'
  },
  'dr-sandeep-sharma': {
    name: 'Dr. Sandeep Sharma (PT)',
    role: 'Senior Consultant – Pediatric Physiotherapy & Developmental Rehabilitation',
    meetCode: 'tna-fykz-etm',
    meetLink: 'https://meet.google.com/tna-fykz-etm',
    spaceName: 'spaces/BSM-Sandeep-Sharma-Peds'
  },
  'mrs-anita-saini': {
    name: 'Mrs. Anita Saini',
    role: 'Director At BSM and Mamatva Child Developmental Centre',
    meetCode: 'jzt-tndu-ooo',
    meetLink: 'https://meet.google.com/jzt-tndu-ooo',
    spaceName: 'spaces/BSM-Reception-Helpdesk'
  }
};

/**
 * Returns OAuth2 Client initialized with the user's credential.json
 */
export function getGoogleOAuth2Client() {
  if (!credentialsData) {
    throw new Error('No Google credentials.json found in project directory.');
  }

  const creds = credentialsData.installed || credentialsData.web;
  if (!creds) {
    throw new Error('Invalid format in credentials.json. Expected "installed" or "web" key.');
  }

  const { client_id, client_secret, redirect_uris } = creds;
  const redirectUri = redirect_uris && redirect_uris.length > 0 ? redirect_uris[0] : 'http://localhost';

  return new google.auth.OAuth2(client_id, client_secret, redirectUri);
}

/**
 * Generate authorization URL if user wants to re-authorize calendar/meet space tokens
 */
export function getAuthUrl(oauth2Client) {
  const scopes = [
    'https://www.googleapis.com/auth/calendar.events'
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
  });
}

/**
 * Authenticated Google Calendar client using token.json
 */
export function getAuthenticatedCalendar() {
  const oauth2Client = getGoogleOAuth2Client();
  const tokenCandidates = [
    path.join(rootPath, 'token.json'),
    path.join(process.cwd(), 'token.json')
  ];

  let tokenData = null;
  for (const tp of tokenCandidates) {
    if (fs.existsSync(tp)) {
      try {
        tokenData = JSON.parse(fs.readFileSync(tp, 'utf-8'));
        break;
      } catch (err) {
        console.warn('Failed reading token.json', err);
      }
    }
  }

  if (!tokenData) {
    throw new Error('Google OAuth token.json not found or expired.');
  }

  oauth2Client.setCredentials(tokenData);
  return google.calendar({ version: 'v3', auth: oauth2Client });
}

/**
 * Creates a genuine, live Google Meet room using Google Calendar API ConferenceData.
 * Returns the verified meetLink (e.g., https://meet.google.com/xxx-yyyy-zzz) and meetCode.
 */
export async function createRealGoogleMeetRoom(title = 'BSM Neuro Rehab Doctor Consultation') {
  try {
    const calendar = getAuthenticatedCalendar();
    const requestId = `meet-req-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    // Create a perpetual recurring daily consultation room on Google Calendar
    // Google Meet links created on recurring events do NOT expire
    const now = new Date();
    const start = new Date(now.getTime() + 5 * 60 * 1000); // 5 mins from now
    const end = new Date(start.getTime() + 60 * 60 * 1000); // 1 hour duration

    const event = {
      summary: title,
      description: 'Official Permanent Consultation Room — BSM Neuro Rehab Hospital, Jaipur',
      start: { 
        dateTime: start.toISOString(),
        timeZone: 'Asia/Kolkata'
      },
      end: { 
        dateTime: end.toISOString(),
        timeZone: 'Asia/Kolkata'
      },
      // Daily recurrence ensures Google keeps the Meet room active perpetually
      recurrence: [
        'RRULE:FREQ=DAILY;COUNT=3650'
      ],
      conferenceData: {
        createRequest: {
          requestId: requestId,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      }
    };

    const res = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
      conferenceDataVersion: 1
    });

    const entryPoints = res.data.conferenceData?.entryPoints;
    const videoEntry = entryPoints?.find(ep => ep.entryPointType === 'video');

    if (videoEntry && videoEntry.uri) {
      const meetLink = videoEntry.uri;
      const meetCode = meetLink.replace(/^https?:\/\/meet\.google\.com\//, '');
      return {
        success: true,
        meetLink,
        meetCode,
        eventId: res.data.id
      };
    }

    throw new Error('Google Calendar did not return a valid conference entry point.');
  } catch (err) {
    console.warn('Google Meet API creation error (falling back to official BSM doctor meet):', err.message);
    return null;
  }
}

/**
 * Deletes a Google Meet calendar event when a doctor is deleted or archived
 */
export async function deleteGoogleMeetEvent(eventId) {
  if (!eventId) return false;
  try {
    const calendar = getAuthenticatedCalendar();
    await calendar.events.delete({
      calendarId: 'primary',
      eventId: eventId
    });
    return true;
  } catch (err) {
    console.warn(`Could not delete Google Calendar event ${eventId}:`, err.message);
    return false;
  }
}

/**
 * Get permanent meet link info for a specific doctor
 */
export function getDoctorPermanentMeet(doctorId) {
  if (doctorId && DOCTOR_MEET_LINKS[doctorId]) {
    return DOCTOR_MEET_LINKS[doctorId];
  }
  // Default fallback link
  return {
    name: 'BSM Telehealth Specialist',
    role: 'Consultant',
    meetCode: 'bsm-neuro-rehab-opd',
    meetLink: 'https://meet.google.com/bsm-neuro-rehab-opd',
    spaceName: 'spaces/BSM-General-Telehealth'
  };
}

