# 🏥 BSM Neuro Rehabilitation & Healthcare

A modern, full-stack hospital management and patient engagement platform built for **BSM Neuro Rehabilitation & Healthcare**. It features comprehensive clinical services, doctor consultation bookings, in-app WebRTC video consultations with live clinical notes, and an administrative operations dashboard.

---

## 🌟 Key Features

- **🌐 Patient Portal & Specialty Explorer**: Explore neurological treatments (Stroke rehabilitation, Matrix Rhythm Therapy - MaRhyThe, spinal cord injury recovery, cerebral palsy therapy, Parkinson's care).
- **📹 Telehealth & In-App Video Consultation Room**:
  - Live virtual consultation room with WebRTC camera & microphone integration.
  - Interactive prescription and clinical note pad for doctors.
  - Live doctor-patient chat during sessions.
  - Direct Google Meet integration backup options.
- **📅 Appointment Booking & Virtual Reception**:
  - Step-by-step specialist selection and slot reservation.
  - Secure UPI and multi-channel payment simulations.
  - Token generator and digital confirmation slip.
- **🛡️ Admin & Hospital Operations Dashboard**:
  - Daily booking schedule management.
  - Emergency bed occupancy tracker (ICU, HDU, Neuro Recovery Suites).
  - Patient queue statuses (Checked-in, In-consultation, Completed).
- **📱 Responsive & Accessible UI**: Clean hospital-grade design built with React, Tailwind CSS, and Lucide Icons.

---

## 📂 Project Architecture

```plaintext
remix-bsm-neuro-rehabilitation-&-healthcare/
├── backend/                             # Backend API & microservices
│   └── src/
│       ├── config/                      # Environment and DB configs
│       ├── controllers/                 # Business logic controllers
│       ├── features/
│       │   └── video/                   # Video consultation backend service
│       │       └── videoRoutes.js       # Video room creation & call lifecycle endpoints
│       ├── models/                      # Data schemas & persistence models
│       ├── routes/                      # Main API route handlers
│       ├── services/                    # Shared hospital logic & utilities
│       └── server.js                    # Express application entry point
│
├── src/                                 # Frontend Application (React + Vite)
│   ├── assets/                          # Images, hospital media assets
│   ├── components/                      # Modular UI components
│   │   ├── Header.tsx                   # Hospital header navigation & helpline
│   │   ├── Hero.tsx                     # Emergency & primary action hero
│   │   ├── ServicesSection.tsx          # Specialized neuro therapy catalogue
│   │   ├── SpecialistsSection.tsx       # Doctors and credentials
│   │   ├── VideoConsultModal.tsx        # Video consult booking & payment flow
│   │   ├── InAppVideoConsultRoom.tsx    # Telehealth room with video/audio controls
│   │   ├── AppointmentSection.tsx       # In-person OPD appointment form
│   │   ├── AdminPanel.tsx               # Hospital management & queue board
│   │   └── ...
│   ├── features/                        # Feature-sliced frontend modules
│   │   └── video/                       # Video consultation entry exports
│   ├── data/
│   │   └── content.ts                   # Hospital doctors, services, FAQs, and info
│   ├── services/
│   │   └── hospitalStore.ts             # State store for bookings & consultations
│   ├── App.tsx                          # Root React application
│   └── main.tsx                         # Client DOM mount
│
├── package.json                         # Unified dependency configuration
├── vite.config.ts                       # Vite bundler configuration
└── tsconfig.json                        # TypeScript settings
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Installation
Install the project dependencies:
```bash
npm install
```

### 3. Running the Frontend Development Server
Start the client application with Vite on `http://localhost:3000`:
```bash
npm run dev
```

### 4. Running the Backend Server
Start the Express API server on `http://localhost:5000`:
```bash
npm run server
```

### 5. Running Typecheck & Linting
Validate TypeScript types across the codebase:
```bash
npm run lint
```

### 6. Production Build
Compile and bundle the frontend for production:
```bash
npm run build
```

---

## 📹 Doctor Permanent Google Meet Links & Telehealth

The application uses the Google Cloud OAuth2 credentials (`credentials.json` / `credential.json.json`) to integrate with Google Meet and Google Calendar APIs. Each doctor and department has a dedicated permanent Google Meet link:

| Doctor / Specialist | Specialty & Role | Permanent Google Meet Link |
|---|---|---|
| **Dr. Vikash Saini (PT)** | Founder & Chief Neuro-Physiotherapist | `https://meet.google.com/bsm-dr-vikash-saini` |
| **Dr. Anil Choudhary (PT)** | Senior Consultant - Sports & Ortho Rehab | `https://meet.google.com/bsm-dr-anil-choudhary` |
| **Dr. Vijesh Sharma (PT)** | Senior Neuro Physiotherapist (CNDT & CDN) | `https://meet.google.com/bsm-dr-vijesh-sharma` |
| **Dr. Shivani Gupta (PT)** | Pediatric Rehab & Autism Lead | `https://meet.google.com/bsm-dr-shivani-gupta` |
| **Dr. Ashok Bagadiya (PT)** | Clinical Neuro-Physiotherapist (Pediatrics & CTEV) | `https://meet.google.com/bsm-dr-ashok-bagadiya` |
| **Dr. Krishan Raj Yadav (PT)** | Movement & Paralysis Recovery Therapist | `https://meet.google.com/bsm-dr-krishan-raj-yadav` |
| **Dr. Sangeeta Saini (PT)** | Senior Geriatric & Women's Health Specialist | `https://meet.google.com/bsm-dr-sangeeta-saini` |
| **Mrs. Anita Saini** | Director of Administration & Patient Care | `https://meet.google.com/bsm-reception-desk` |

Patients booking a video consultation automatically receive their doctor's designated permanent Google Meet link alongside access to the In-App WebRTC virtual room.

---

## 📡 API Overview (Backend)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health status check |
| `POST` | `/api/video/create-room` | Generates a new video consultation room session |
| `GET` | `/api/video/room/:roomId` | Retrieves consultation session status and details |
| `POST` | `/api/video/end-call` | Concludes consultation and saves logs |
| `POST` | `/api/appointments` | Receives and registers OPD appointments |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide React, Motion.
- **Backend**: Node.js, Express, CORS, Dotenv.
- **Tooling**: Vite 5, TSX, ESLint / TSC.

