/**
 * backend/src/features/legal/legalRoutes.js
 * API for retrieving and updating Privacy Policy and Terms & Conditions
 */
import express from 'express';
import { LegalPolicy } from '../../models/LegalPolicy.js';
import { isDBConnected } from '../../config/database.js';
import { requireAdminAuth } from '../../middleware/authMiddleware.js';

const router = express.Router();

export const DEFAULT_PRIVACY_POLICY = `Privacy Policy
BSM Neuro Rehab & Mamatva
Operated by Bhagwan Sahay Memorial Trust
Website: https://bsmneurorehab.com/
Effective Date: 30 October 2026
Last Updated: 30 October 2026

1. Introduction
Bhagwan Sahay Memorial Trust ("we", "our", or "us") operates BSM Neuro Rehab and Mamatva, a rehabilitation and therapy organization based in Jaipur, Rajasthan, India.
We respect the privacy of our website visitors, patients, parents, guardians and individuals who contact us. This Privacy Policy explains how we collect, use, store and protect personal information when you visit our website, submit an enquiry or request an appointment.

2. Information We Collect
We may collect the following categories of information when you use our website or services:

A. Personal Information
- Full name
- Phone number
- Email address
- Contact details

B. Appointment Information
- Preferred appointment date and time
- Requested therapy or service
- Appointment enquiries
- Communication and scheduling details

C. Health and Medical Information
When voluntarily provided for consultation or therapy purposes, we may collect:
- Patient health concerns
- Medical and rehabilitation history
- Therapy requirements
- Developmental and communication-related information
- Relevant information provided by parents or guardians

D. Technical Information
When you visit our website, certain technical information may be collected through website technologies, including browser type, device information, IP address and website usage data.

3. How We Use Your Information
We use collected information for legitimate organizational and service-related purposes, including:
- Responding to enquiries and questions.
- Managing appointment requests and scheduling.
- Contacting patients or guardians regarding appointments.
- Understanding individual therapy and rehabilitation requirements.
- Providing information about our services.
- Coordinating patient communication and support.
- Improving our website and services.
- Maintaining administrative and operational records.
- Meeting applicable legal and regulatory requirements.

4. Sharing of Personal Information
We do not sell or rent personal information to third parties.
We may share relevant information with trusted service providers when necessary for website hosting, communication, appointment management, technical operations or other legitimate organizational purposes.
We may also disclose information when required by applicable laws, regulations or lawful requests from authorized authorities.

5. Google Services and Authentication
Our website and related applications may use third-party services, including Google services, for authentication or other functionality where implemented.
If you choose to use Google Sign-In, certain profile information, such as your name, email address and profile details, may be shared with us according to the permissions you authorize.
Information received through Google APIs will be used only for the purposes disclosed to users and in accordance with applicable Google API Services User Data Policy requirements.
We do not use Google user data for advertising or sell it to third parties.

6. Data Security
We take reasonable technical and organizational measures to protect personal information against unauthorized access, alteration, disclosure or destruction.
However, no method of electronic transmission or storage is completely secure. Therefore, we cannot guarantee absolute security of information transmitted through the internet.

7. Data Retention and Deletion
We retain personal information only for as long as reasonably necessary to provide our services, manage appointments, maintain records and fulfil applicable legal obligations.
You may request access, correction or deletion of your personal information, subject to applicable legal and record-retention requirements.
To request deletion or modification of your information, contact us using the email address provided below.

8. Children's Privacy
Our organization provides pediatric rehabilitation, autism and developmental support services.
Where personal information relates to a child, we expect the information to be provided by a parent or legally authorized guardian.
We handle children's personal information responsibly and use it only for legitimate service, communication and administrative purposes.

9. Cookies and Website Technologies
Our website may use cookies and similar technologies to maintain website functionality, improve user experience and understand website usage.
You can manage or disable cookies through your browser settings. Certain website features may not function properly if cookies are disabled.

10. Third-Party Websites
Our website may contain links to third-party websites or services.
We are not responsible for the privacy practices, content or security of external websites. Users should review the privacy policies of those services before sharing personal information.

11. Your Privacy Rights
Subject to applicable laws, you may request to:
- Access your personal information.
- Correct inaccurate or incomplete information.
- Request deletion of your personal information.
- Withdraw consent where processing is based on consent.
- Ask questions about the collection and use of your information.
You can submit these requests through our official contact email.

12. Changes to This Privacy Policy
We may update this Privacy Policy to reflect changes in our services, technology or applicable legal requirements.
Any updated version will be published on this website with a revised last-updated date.

13. Contact Information
For privacy-related questions, requests or concerns, please contact:
Organization: Bhagwan Sahay Memorial Trust
Public Brand: BSM Neuro Rehab & Mamatva
Email: Bsmnuero@gmail.com
Phone: +91 9982655007
Address: Suraji's Paradise, 76, Jamnapuri, Murlipura Scheme, Jaipur, Rajasthan 302039, India
Website: https://bsmneurorehab.com/`;

export const DEFAULT_TERMS_OF_SERVICE = `Terms of Service
BSM Neuro Rehab & Mamatva
Operated by Bhagwan Sahay Memorial Trust
Website: https://bsmneurorehab.com/
Effective Date: 30 October 2026
Last Updated: 30 October 2026

1. Acceptance of Terms
Welcome to BSM Neuro Rehab and Mamatva, operated by Bhagwan Sahay Memorial Trust.
By accessing or using https://bsmneurorehab.com/, you agree to these Terms of Service and the applicable policies published on our website.
If you do not agree with these terms, please discontinue using the website.

2. About Our Organization
Bhagwan Sahay Memorial Trust operates BSM Neuro Rehab and Mamatva, providing rehabilitation, physiotherapy, therapy, education and developmental support services in Jaipur, Rajasthan.
Our services include:
- Autism and Developmental Care
- ADHD Support
- Cerebral Palsy Care
- Down Syndrome Support
- Neuro Rehabilitation
- Stroke and Paralysis Rehabilitation
- Pediatric Physiotherapy
- Speech Therapy
- Occupational Therapy
- Special Education
- Orthopedic and Musculoskeletal Rehabilitation
- Sports and Athletic Rehabilitation
- Behaviour and Parent Counselling

3. Website Usage
You agree to use our website for lawful purposes and in a responsible manner.
You must not:
- Use the website for fraudulent or misleading activities.
- Attempt unauthorized access to our website or systems.
- Interfere with website security or functionality.
- Submit false or misleading information.
- Use website content for unlawful purposes.
- Attempt to disrupt or damage website services.
We reserve the right to restrict access where misuse or unauthorized activity is identified.

4. Appointment Requests and Bookings
Our website allows visitors to submit appointment enquiries and requests.
By submitting an appointment request, you acknowledge that:
- The information you provide should be accurate and complete.
- Our team may contact you using your provided phone number or email address.
- An appointment request does not automatically guarantee confirmation.
- Appointment availability depends on the schedules of our professionals.
- Appointment timing and service details are subject to confirmation by our team.
- Any changes or cancellations should be communicated to our organization.

5. Healthcare and Medical Disclaimer
The information provided on our website is intended for general informational and educational purposes.
Website content does not constitute a medical diagnosis, prescription or substitute for professional medical consultation.
Treatment and rehabilitation plans depend on individual assessments and professional recommendations.
Results may vary between individuals depending on their condition, participation and other relevant factors.
For medical emergencies, contact appropriate emergency medical services instead of relying on our website or appointment facilities.

6. User Responsibilities
Users are responsible for providing accurate information when submitting enquiries or appointment requests.
If you provide information concerning a child or another individual, you must have the necessary legal authority or consent to provide that information.
Parents and guardians are responsible for communicating relevant information required for a child's therapy and rehabilitation services.

7. Payments and Service Charges
Any applicable consultation, therapy or service charges will be communicated by our organization.
Where online payment facilities are provided, the applicable payment details and conditions will be displayed during the payment process.
Users should verify payment information before completing a transaction.

8. Intellectual Property
The content published on our website, including text, logos, graphics, images, branding and other materials, belongs to or is used with authorization by Bhagwan Sahay Memorial Trust or the respective rights holders.
You may not reproduce, distribute, modify or commercially exploit website content without prior written permission, except where permitted by applicable law.

9. Third-Party Services and Links
Our website may provide links or integrations with third-party platforms for communication, authentication, hosting or other functionality.
Such third-party services operate under their own terms, conditions and privacy policies.
Bhagwan Sahay Memorial Trust is not responsible for the independent policies, availability or practices of external websites and platforms.

10. Limitation of Liability
We make reasonable efforts to maintain accurate information and accessible website services.
However, we do not guarantee uninterrupted website availability or that all website information will always be free from errors.
To the extent permitted by applicable law, Bhagwan Sahay Memorial Trust shall not be liable for losses arising from temporary website interruptions, technical failures or unauthorized misuse of website information.
Nothing in these terms excludes liability that cannot legally be excluded.

11. Privacy Policy
Your use of our website is also governed by our Privacy Policy, which explains how we collect, use and protect personal information.
Privacy Policy: https://bsmneurorehab.com/privacy-policy/
By using our website, you acknowledge that you have had the opportunity to review our Privacy Policy.

12. Changes to These Terms
We reserve the right to modify or update these Terms of Service when necessary.
Updated terms will be published on our website with a revised last-updated date.
Continued use of the website after changes are published constitutes acceptance of the revised terms, to the extent permitted by applicable law.

13. Governing Law and Jurisdiction
These Terms of Service shall be governed by the applicable laws of India.
Subject to applicable law, disputes arising in connection with these terms shall be subject to the jurisdiction of competent courts in Jaipur, Rajasthan.

14. Contact Information
For questions, concerns or assistance regarding these Terms of Service, please contact:
Organization: Bhagwan Sahay Memorial Trust
Public Brand: BSM Neuro Rehab & Mamatva
Email: Bsmnuero@gmail.com
Phone: +91 9982655007
Address: Suraji's Paradise, 76, Jamnapuri, Murlipura Scheme, Jaipur, Rajasthan 302039, India
Website: https://bsmneurorehab.com/`;

// Seed policies if not present in MongoDB
export async function seedPoliciesIfEmpty() {
  if (!isDBConnected()) return;
  try {
    const privacy = await LegalPolicy.findOne({ type: 'privacy-policy' });
    if (!privacy) {
      await LegalPolicy.create({
        type: 'privacy-policy',
        title: 'Privacy Policy',
        content: DEFAULT_PRIVACY_POLICY,
        lastUpdated: '30 October 2026'
      });
    }

    const terms = await LegalPolicy.findOne({ type: 'terms-and-conditions' });
    if (!terms) {
      await LegalPolicy.create({
        type: 'terms-and-conditions',
        title: 'Terms of Service',
        content: DEFAULT_TERMS_OF_SERVICE,
        lastUpdated: '30 October 2026'
      });
    }
  } catch (err) {
    console.warn('Policy seed warning:', err.message);
  }
}

// GET /api/legal/:type
router.get('/:type', async (req, res) => {
  const { type } = req.params;
  const normalized = (type === 'privacy-policy' || type === 'privacypolicy') 
    ? 'privacy-policy' 
    : (type === 'terms-and-conditions' || type === 'termsandconditions' || type === 'termsofservice')
    ? 'terms-and-conditions'
    : type;

  try {
    if (isDBConnected()) {
      const policy = await LegalPolicy.findOne({ type: normalized });
      if (policy) {
        return res.json({ success: true, policy });
      }
    }

    const fallbackContent = normalized === 'privacy-policy' ? DEFAULT_PRIVACY_POLICY : DEFAULT_TERMS_OF_SERVICE;
    const fallbackTitle = normalized === 'privacy-policy' ? 'Privacy Policy' : 'Terms of Service';

    return res.json({
      success: true,
      policy: {
        type: normalized,
        title: fallbackTitle,
        content: fallbackContent,
        lastUpdated: '30 October 2026'
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/legal/:type (Admin Only)
router.put('/:type', requireAdminAuth, async (req, res) => {
  const { type } = req.params;
  const { content, title, lastUpdated } = req.body;
  const normalized = (type === 'privacy-policy' || type === 'privacypolicy') 
    ? 'privacy-policy' 
    : 'terms-and-conditions';

  try {
    const update = {
      content,
      title: title || (normalized === 'privacy-policy' ? 'Privacy Policy' : 'Terms of Service'),
      lastUpdated: lastUpdated || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    };

    if (isDBConnected()) {
      const saved = await LegalPolicy.findOneAndUpdate(
        { type: normalized },
        { $set: update },
        { upsert: true, new: true }
      );
      return res.json({ success: true, policy: saved });
    }

    return res.json({ success: true, policy: { type: normalized, ...update } });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
