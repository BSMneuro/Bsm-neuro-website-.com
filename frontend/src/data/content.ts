import { ServiceItem, Specialist, TestimonialItem } from '../types';
import vikashImg from '../assets/images/vikash-saini.jpeg';
import anilImg from '../assets/images/anil-choudhary.jpeg';
import sandeepImg from '../assets/images/sandeep-sharma.jpeg';
import anitaImg from '../assets/images/anita-saini.jpeg';

export const HOSPITAL_INFO = {
 name: 'BSM Neuro Rehab',
 legalName: 'Shree BSM Physiotherapy & Rehabilitation Centre',
 trustName: 'Bhagwan Sahay Memorial (BSM) Trust',
 childCentre: 'Mamatva Child Development Centre',
 establishedYear: '2006',
 experienceYears: '20+',
 patientsTreated: '15,000+',
 teamMembers: '20+',
 address: {
 line1: "Suraji's Paradise, 76, Jamnapuri",
 line2: 'Murlipura Scheme, near Rose Public School',
 city: 'Jaipur',
 state: 'Rajasthan',
 pincode: '302039',
 country: 'India',
 fullFormatted: "Suraji's Paradise, 76, Jamnapuri, Murlipura Scheme, Jaipur, Rajasthan 302039, India"
 },
 contacts: {
 primaryPhone: '+91 99826 55007',
 primaryPhoneRaw: '+919982655007',
 secondaryPhone: '0141-4364977',
 secondaryPhoneRaw: '01414364977',
 clinicDesk: '',
 whatsapp: '+91 99826 55007',
 whatsappLink: 'https://wa.me/919982655007?text=Hello%20BSM%20Neuro%20Rehab%2C%20I%20would%20like%20to%20inquire%20about%20an%20appointment.',
 primaryEmail: 'bsmneuro@gmail.com',
 infoEmail: '',
 websites: ['https://www.bsmneurorehab.in', 'https://bsmneurorehab.com']
 },
 timings: {
 monSat: '9:00 AM – 7:00 PM',
 sunday: '9:00 AM – 1:00 PM',
 emergency: 'Helpline: +91 99826 55007 / 0141-4364977'
 }
};

export const SERVICES_DATA: ServiceItem[] = [
 {
 id: 'neuro-rehabilitation',
 title: 'Neuro Rehabilitation & Paralysis Care',
 shortDescription: 'Advanced neurological therapy for stroke, hemiplegia, paraplegia, and central nervous system conditions to restore gait, balance, and independence.',
 fullDescription: 'BSM Neuro Rehab is a renowned center for neurological recovery. Our specialized neuro-physiotherapists utilize task-specific training, neuroplasticity facilitation, gait retraining harnesses, and neuromodulation to help stroke survivors, spinal injury patients, and individuals with paralysis regain mobility and functional self-reliance.',
 category: 'neuro',
 iconName: 'Brain',
 images: [
 '/Ortho%20Rehab/Ortho%20Rehab.jpeg',
 '/Ortho%20Rehab/Ortho%20Rehab%202.jpeg'
 ],
 keyBenefits: [
 'Gait restoration with body-weight support harness',
 'Neuro-developmental therapy (CNDT/Bobath techniques)',
 'Spasticity and muscle tone management',
 'Matrix Rhythm Therapy (MaRhyThe) for neuromuscular regeneration'
 ],
 commonConditions: [
 'Brain Stroke (Ischemic & Hemorrhagic) & Hemiplegia',
 'Spinal Cord Injury (Paraplegia & Quadriplegia)',
 'Parkinson\'s Disease & Movement Disorders',
 'Guillain-Barré Syndrome (GBS) & Neuropathy',
 'Traumatic Brain Injury (TBI) & Bell\'s Palsy'
 ],
 sessionDuration: '60 - 90 mins'
 },
 {
 id: 'pediatric-physiotherapy',
 title: 'Pediatric Therapy',
 shortDescription: 'Comprehensive developmental therapy for Cerebral Palsy, Autism (ASD), ADHD, Down Syndrome, and pediatric motor milestone delays at Mamatva Centre.',
 fullDescription: 'Under our Mamatva Child Development wing, our pediatric specialists deliver gentle, evidence-based early intervention for children facing developmental challenges. We combine sensory integration gyms, neurodevelopmental handling, play therapy, and postural correction to help every child achieve their fullest potential.',
 category: 'developmental',
 iconName: 'Sparkles',
 images: [
 '/Pediatric%20Rehab/Pediatric%20Rehab.jpeg',
 '/Developmental%20Delay/Developmental%20Delay.jpeg'
 ],
 keyBenefits: [
 'Multi-sensory integration therapy in custom sensory gym',
 'Early milestone tracking (sitting, standing, walking, balance)',
 'Certified Neuro-Developmental Treatment (CNDT) for Cerebral Palsy',
 'Empowering parents with customized home play protocols'
 ],
 commonConditions: [
 'Cerebral Palsy (Spastic, Athetoid, Ataxic)',
 'Autism Spectrum Disorder (ASD) & Sensory Processing',
 'Attention Deficit Hyperactivity Disorder (ADHD)',
 'Down Syndrome & Genetic Conditions',
 'Global Developmental Delay (GDD) & Clubfoot (CTEV)'
 ],
 sessionDuration: '45 - 60 mins'
 },
 {
 id: 'orthopedic-sports-rehab',
 title: 'Orthopedic & Sports Physiotherapy',
 shortDescription: 'Relief and rehabilitation for sciatica, slip disc, cervical spondylosis, knee osteoarthritis, frozen shoulder, and sports injuries.',
 fullDescription: 'Our sports and musculoskeletal physiotherapy wing offers targeted relief for acute and chronic pain. Utilizing certified dry needling (CDN), manual therapy, spinal traction, and advanced electrotherapy (IFT, TENS, Ultrasound), we help active individuals and athletes return to peak mobility without surgery.',
 category: 'therapy',
 iconName: 'Activity',
 images: [
 '/Ortho%20Rehab/Ortho%20Rehab%203.jpeg',
 '/Ortho%20Rehab/Ortho%20Rehab.jpeg',
 '/Ortho%20Rehab/Ortho%20Rehab%202.jpeg'
 ],
 keyBenefits: [
 'Certified Dry Needling (CDN) & Cupping Therapy',
 'Spinal decompression therapy for sciatica & slip disc',
 'Manual joint mobilization & myofascial trigger release',
 'Post-operative rehabilitation (knee replacement, ACL reconstruction)'
 ],
 commonConditions: [
 'Sciatica & Lumbar Disc Herniation (Slip Disc)',
 'Cervical Spondylosis & Chronic Neck Stiffness',
 'Knee Osteoarthritis & Meniscus/ACL Injuries',
 'Frozen Shoulder (Adhesive Capsulitis)',
 'Post-Fracture Joint Stiffness & Tendonitis'
 ],
 sessionDuration: '45 - 60 mins'
 },
 {
 id: 'occupational-therapy',
 title: 'Occupational Therapy & ADL Training',
 shortDescription: 'Retraining fine motor skills, hand coordination, bilateral use, and Activities of Daily Living (ADLs) for complete home and workplace independence.',
 fullDescription: 'Occupational therapy bridges clinical recovery with everyday life. We guide stroke survivors, trauma patients, and children with coordination deficits to master self-feeding, writing, dressing, computer use, and personal care through specialized adaptive tools and sensory-motor drills.',
 category: 'therapy',
 iconName: 'HandMetal',
 images: [
      '/Developmental%20Delay/Developmental%20Delay.jpeg'
    ],
 keyBenefits: [
 'Activities of Daily Living (ADL) simulation suite',
 'Hand rehabilitation & fine motor coordination drills',
 'Adaptive tool prescription and ergonomic modifications',
 'Cognitive perceptual and sensory-motor training'
 ],
 commonConditions: [
 'Upper limb hemiparesis & finger spasticity',
 'Loss of hand dominance and writing difficulties',
 'Dyspraxia and fine-motor developmental delays',
 'Cognitive processing challenges post-brain injury'
 ],
 sessionDuration: '45 - 60 mins'
 },
 {
 id: 'speech-language-therapy',
 title: 'Speech, Language & Swallowing (Dysphagia) Care',
 shortDescription: 'Expert therapy for post-stroke aphasia, dysarthria, stuttering, child speech delays, and feeding/swallowing difficulties.',
 fullDescription: 'Our certified speech therapists and audiology professionals diagnose and treat communication, voice, articulation, and swallowing disorders. From stroke survivors regaining conversational speech to toddlers learning their first communicative words, we provide structured, compassionate guidance.',
 category: 'therapy',
 iconName: 'MessageSquare',
 images: [
 '/Speech%20Therapy/Speech%20Therapy.jpeg',
 '/Speech%20Therapy/Speech%20Therapy%202.jpeg'
 ],
 keyBenefits: [
 'Oral motor and swallowing (dysphagia) rehabilitation',
 'Post-stroke aphasia recovery & word retrieval practice',
 'Child speech delay and articulation correction',
 'Augmentative and Alternative Communication (AAC) support'
 ],
 commonConditions: [
 'Post-stroke Aphasia, Apraxia & Dysarthria',
 'Dysphagia (Difficulty swallowing & choking risks)',
 'Childhood Speech Delay & Autism Communication Deficits',
 'Stammering, Stuttering & Voice Disorders'
 ],
 sessionDuration: '45 mins'
 },
 {
 id: 'behavior-special-education',
 title: 'Behavior Therapy & Special Education',
 shortDescription: 'Structured behavioral intervention, attention enhancement, and individualized educational plans (IEP) for children with special needs.',
 fullDescription: 'Designed for children with Autism Spectrum Disorder, ADHD, and learning differences. Our certified behavior therapists and special educators use positive reinforcement, routine building, and sensory regulation strategies to enhance attention, social adaptability, and classroom readiness.',
 category: 'counselling',
 iconName: 'HeartHandshake',
 images: [
 '/Developmental%20Delay/Developmental%20Delay.jpeg',
 '/Pediatric%20Rehab/Pediatric%20Rehab.jpeg'
 ],
 keyBenefits: [
 'Applied Behavior Analysis (ABA) based behavioral conditioning',
 'Attention span enhancement & hyperactive impulse control',
 'Individualized Education Program (IEP) design',
 'Caregiver & family counseling for home behavior management'
 ],
 commonConditions: [
 'Autism Spectrum Disorder (social & behavioral hurdles)',
 'ADHD (hyperactivity, impulsivity, focus deficits)',
 'Learning disabilities (dyslexia, dysgraphia)',
 'Caregiver anxiety, emotional stress & family guidance'
 ],
 sessionDuration: '50 mins'
 }
];

export const SPECIALISTS_DATA: Specialist[] = [
 {
 id: 'dr-anil-choudhary',
 name: 'Dr. Anil Chaudhary (PT)',
 title: 'Senior Consultant – Sports Physiotherapy & Injury Rehabilitation',
 role: 'Clinical Lead for Sports & Musculoskeletal Recovery',
 qualifications: 'BPT, MPT (Sports)',
 specialties: ['Sports Injury Rehabilitation', 'Musculoskeletal Disorders', 'Performance Recovery', 'Injury Prevention'],
 whatTheyTreat: [
 'Sports Injury Rehabilitation & ACL Tears',
 'Musculoskeletal Disorders & Joint Pain',
 'Strength, Mobility & Peak Performance Recovery',
 'Spine, Sciatica & Slip Disc Care',
 'Post-Surgical Joint & Ligament Rehab'
 ],
 videoConsultFee: 1000,
 permanentMeetCode: 'kej-khhb-you',
 experience: '15+ Years of Experience',
 image: anilImg,
 availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
 bio: 'Specializes in sports injury rehabilitation, musculoskeletal disorders, and performance recovery. With over 15 years of experience, he focuses on evidence-based treatment, injury prevention, and helping athletes regain strength, mobility, and peak physical performance.'
 },
 {
 id: 'dr-vikash-saini',
 name: 'Dr. Vikas Saini (PT)',
 title: 'Senior Consultant – Neurophysiotherapy & Neurological Rehabilitation',
 role: 'Founder, Managing Director & Senior Consultant',
 qualifications: 'BPT, MPT (Neurology)',
 specialties: ['Stroke & Hemiplegia Rehab', 'Spinal Cord Injuries', 'Traumatic Brain Injuries', 'Individualized Neuro-Rehab'],
 whatTheyTreat: [
 'Brain Stroke Recovery & Hemiplegia',
 'Spinal Cord Injuries (Paraplegia/Quadriplegia)',
 'Traumatic Brain Injuries & Movement Disorders',
 'Paralysis, Spasticity & Balance Retraining',
 'Restoring Mobility & Functional Independence'
 ],
 videoConsultFee: 1000,
 permanentMeetCode: 'ccw-ijzj-snc',
 experience: '17+ Years of Experience',
 image: vikashImg,
 availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
 bio: "Specializes in neurological rehabilitation, including stroke, spinal cord injuries, traumatic brain injuries, and other neurological disorders. With over 17 years of experience, he focuses on restoring mobility, improving functional independence, and enhancing patients' quality of life through individualized rehabilitation."
 },
 {
 id: 'dr-sandeep-sharma',
 name: 'Dr. Sandeep Sharma (PT)',
 title: 'Senior Consultant – Pediatric Physiotherapy & Developmental Rehabilitation',
 role: 'Clinical Consultant for Pediatric Development',
 qualifications: 'BPT, MPT, PDA',
 specialties: ['Pediatric Developmental Conditions', 'Motor Dysfunction Rehabilitation', 'Functional Movement Abilities', 'Sensory & Milestone Care'],
 whatTheyTreat: [
 'Pediatric Developmental Conditions & Delayed Milestones',
 'Cerebral Palsy, Autism & Motor Dysfunction',
 'Individualized Pediatric Physical Therapy',
 'Improving Movement Abilities & Long-Term Independence',
 'Sensory Gym & Functional Posture Retraining'
 ],
 videoConsultFee: 1000,
 permanentMeetCode: 'tna-fykz-etm',
 experience: '26+ Years of Experience',
 image: sandeepImg,
 availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
 bio: 'Brings over 26 years of experience in physiotherapy and rehabilitation, with a focus on pediatric developmental conditions, motor dysfunction, and functional rehabilitation. His approach emphasizes individualized therapy, improving movement abilities, and supporting long-term functional independence.'
 },
 {
 id: 'mrs-anita-saini',
 name: 'Mrs. Anita Saini',
 title: 'Director At BSM and Mamatva Child Developmental Centre',
 role: 'Clinical Operations & Family Support',
 qualifications: 'Director, BSM Neuro Rehab and Mamatva Child Developmental Centre ',
 specialties: ['Patient Advocacy', 'Rehab Pathway Coordination', 'Caregiver Counseling'],
 whatTheyTreat: [
 'Admission Guidance & Inpatient Planning',
 'Mamatva Child Development Enrolment',
 'Caregiver Counseling & Stress Respite',
 'Rehabilitation Package Estimation'
 ],
 videoConsultFee: 1000,
 permanentMeetCode: 'jzt-tndu-ooo',
 experience: '20+ Years Centre Leadership',
 image: anitaImg,
 availability: 'Monday – Saturday: 9:00 AM – 7:00 PM',
 bio: 'Leading administration and patient advocacy at BSM Neuro Rehab. Mrs. Anita Saini ensures that every family receiving care experiences empathy, seamless logistics, and continuous emotional support.'
 }
];

export const DOCTOR_IMAGES_MAP: Record<string, string> = {
  'dr-vikash-saini': vikashImg,
  'dr-anil-choudhary': anilImg,
  'dr-sandeep-sharma': sandeepImg,
  'mrs-anita-saini': anitaImg,
};

export function getDoctorImage(doctorId: string, customImage?: string): string {
  // 1. If a custom image was uploaded by admin or provided (Data URL, URL, path), prioritize it
  if (customImage && typeof customImage === 'string' && customImage.trim() !== '') {
    if (customImage.startsWith('http') || customImage.startsWith('data:') || customImage.startsWith('/') || customImage.startsWith('blob:')) {
      return customImage;
    }
  }
  // 2. If it's one of our core faculty members, return their official photograph
  if (DOCTOR_IMAGES_MAP[doctorId]) {
    return DOCTOR_IMAGES_MAP[doctorId];
  }
  // 3. For any other doctor without a photo, return empty string so the UI displays their professional initials badge instead of Dr. Vikash's picture
  return '';
}

export const PATIENT_JOURNEY_STEPS = [
 {
 step: '01',
 title: 'Initial Consultation & Clinical Intake',
 subtitle: 'Listening to your recovery journey',
 duration: '45 - 60 Minutes',
 description: 'We welcome the patient and family to our Murlipura Scheme center. Our senior specialists review detailed medical discharge summaries, neuro-imaging (MRI/CT), surgical history, and current functional difficulties.',
 deliverables: [
 'Comprehensive neurological & physical evaluation',
 'Review of MRI, CT scans, and discharge summaries',
 'Identifying patient and family rehabilitation goals',
 'Recommendation of initial therapy program'
 ]
 },
 {
 step: '02',
 title: 'Standardized Functional Assessment',
 subtitle: 'Objective measurement of mobility & tone',
 duration: '60 - 90 Minutes',
 description: 'Our team assesses muscle spasticity (Modified Ashworth Scale), joint range of motion, trunk control, balance (Berg Balance Scale), sensory processing, and speech or swallowing capabilities.',
 deliverables: [
 'Objective gait and balance baseline report',
 'Upper-limb fine motor and grip dexterity metrics',
 'Pediatric developmental milestones / sensory screening',
 'Risk assessment for falls and joint contractures'
 ]
 },
 {
 step: '03',
 title: 'Customized Care Protocol & Modalities',
 subtitle: 'Targeted roadmaps with modern technology',
 duration: 'Structured Weekly Cycles',
 description: 'A personalized multidisciplinary protocol is initiated combining specialized neuro-physiotherapy, Matrix Rhythm Therapy, sensory gym sessions, or dry needling with dedicated 1-on-1 clinician guidance.',
 deliverables: [
 'Milestone-driven therapy schedule (inpatient / outpatient)',
 'Integration of robotic harness / sensory integration room',
 'Daily home exercises & caregiver transfer training',
 'Clear, achievable 30-day and 90-day targets'
 ]
 },
 {
 step: '04',
 title: 'Progress Tracking & Community Re-entry',
 subtitle: 'Objective measuring, maintenance & empowerment',
 duration: 'Every 2-4 Weeks',
 description: 'We track real-world functional improvements, adjusting treatment intensity as muscle strength and neural pathways regenerate, preparing the patient for full community and home independence.',
 deliverables: [
 'Periodic functional recovery assessment charts',
 'Guidance on orthotics, braces (AFO), and assistive aids',
 'Caregiver empowerment & home safety setup',
 'Maintenance protocols for long-term health'
 ]
 }
];

export const TESTIMONIALS_DATA: TestimonialItem[] = [
 {
 id: 'test-1',
 patientInitial: 'Rameshwar Sharma',
 relation: 'Brain Stroke Survivor (Jaipur)',
 condition: 'Post-Stroke Hemiplegia & Paralysis Recovery',
 quote: 'After my brain stroke, my left side was completely paralyzed and I was bedridden. When my family brought me to Dr. Vikash Saini at BSM Neuro Rehab, he gave us immense confidence. With their harness gait training, Matrix therapy, and dedicated exercises, I am now able to walk without support and hold things with my hand again.',
 outcome: 'Independent walking regained after 4 months of intensive neuro-rehab',
 duration: '4 months structured therapy',
 isIllustrative: false
 },
 {
 id: 'test-2',
 patientInitial: 'Sunita & Mahendra Choudhary',
 relation: 'Parents of 5-Year-Old Patient (Rajasthan)',
 condition: 'Cerebral Palsy & Developmental Milestone Delay',
 quote: 'Our son was diagnosed with spastic cerebral palsy and was unable to stand or speak properly at age 4. The pediatric team at Mamatva / BSM Neuro Rehab worked with extreme patience in the sensory gym and CNDT therapy. Today our son is standing with minimal support, speaking sentences, and going to school happily.',
 outcome: 'Significant motor milestone gains and speech articulation improvement',
 duration: '6 months pediatric care',
 isIllustrative: false
 },
 {
 id: 'test-3',
 patientInitial: 'Kamlesh Gupta',
 relation: 'IT Professional (Jaipur)',
 condition: 'Severe Sciatica & L4-L5 Disc Herniation',
 quote: 'I had acute sciatica pain shooting down my right leg and doctors had recommended spine surgery. Dr. Anil Choudhary and Dr. Vijesh Sharma treated me with Certified Dry Needling, traction, and core realignment at BSM. Within 3 weeks my pain was completely gone, without any operation.',
 outcome: '100% pain relief and full return to work without spine surgery',
 duration: '3 weeks targeted therapy',
 isIllustrative: false
 }
];

export const FAQS_DATA = [
 {
 question: 'Where is BSM Neuro Rehab located in Jaipur?',
 answer: 'We are located at Suraji\'s Paradise, 76, Jamnapuri, Murlipura Scheme, Jaipur, Rajasthan 302039 (near Rose Public School). The centre is easily accessible by car, cab, or public transit, and features universal ramp and wheelchair access.'
 },
 {
 question: 'What conditions does BSM Neuro Rehab specialize in?',
 answer: 'We specialize in: 1) Adult Neuro-Rehabilitation (Paralysis, Stroke / Hemiplegia, Spinal Cord Injury, Parkinson\'s, GBS, Bell\'s Palsy); 2) Pediatric Development at Mamatva Centre (Cerebral Palsy, Autism Spectrum Disorder, ADHD, Down Syndrome); 3) Orthopedic & Sports Physiotherapy (Sciatica, Slip Disc, Knee Osteoarthritis, Frozen Shoulder); and 4) Speech, Occupational, and Behavioral Therapies.'
 },
 {
 question: 'Who leads the clinical team at BSM Neuro Rehab?',
 answer: 'BSM Neuro Rehab was founded and led by Dr. Vikash Saini (MPT Neuro, PhD Scholar), a renowned senior consultant neuro-physiotherapist with clinical expertise in neurological recovery, supported by a multidisciplinary team of specialized physiotherapists and therapists.'
 },
 {
 question: 'Do you offer both Inpatient (IPD) and Outpatient (OPD) rehabilitation?',
 answer: 'Yes! We offer comprehensive outpatient therapy sessions as well as day-care / intensive rehabilitation protocols for patients traveling from different districts of Rajasthan and across India requiring intensive multi-hour therapy cycles.'
 },
 {
 question: 'How do I book an appointment or consult Dr. Vikash Saini?',
 answer: 'You can book an appointment directly through our website form, call our patient helpline at +91 99826 55007 / 0141-4364977, or send a WhatsApp message to +91 99826 55007. Our clinical desk is open Monday to Saturday from 8:00 AM to 8:00 PM.'
 },
 {
 question: 'What advanced therapy technologies are available at BSM?',
 answer: 'Our center is equipped with Body-Weight Supported Overhead Gait analysis equipment, a dedicated Pediatric Multi-Sensory Integration (SI) Gym, Certified Dry Needling (CDN), Electrotherapy (IFT, TENS, Ultrasound, Traction, Muscle Stimulators), and Speech-Language diagnostic tools.'
 }
];
