// New policy pages (Phase C). DRAFTS pending client approval and legal review
// before domain cutover — see docs/APPROVALS.md. Written for New Mexico, plain
// language, no guarantees, no legal-action wording, office contacted first.
import { EffectiveDate, ContactBlock, PRACTICE, MAIN, HOURS } from './shared';

const OCR = (
  <p>
    U.S. Department of Health and Human Services, Office for Civil Rights
    <br />
    200 Independence Avenue SW, Room 509F, HHH Building, Washington, D.C. 20201
    <br />
    Phone: 1-800-368-1019 (TDD: 1-800-537-7697)
    <br />
    Online: <a href="https://ocrportal.hhs.gov/" target="_blank" rel="noopener noreferrer">https://ocrportal.hhs.gov/</a>
  </p>
);

function Hipaa() {
  return (
    <>
      <EffectiveDate />
      <p>
        This notice describes how medical and dental information about you may be used and disclosed and how you can
        get access to this information. Please review it carefully.
      </p>
      <h2>Your rights</h2>
      <p>When it comes to your health information, you have certain rights. You can:</p>
      <ul>
        <li><strong>Get a copy of your health and claims records.</strong> Ask us to see or get a copy of your records. We will provide a copy or a summary, usually within 30 days of your request. We may charge a reasonable, cost-based fee.</li>
        <li><strong>Ask us to correct your records.</strong> If you think information is incorrect or incomplete, ask us to correct it. We may say no, but we will tell you why in writing within 60 days.</li>
        <li><strong>Request confidential communications.</strong> Ask us to contact you in a specific way (for example, a home or office phone) or to send mail to a different address. We will say yes to all reasonable requests.</li>
        <li><strong>Ask us to limit what we use or share.</strong> Ask us not to use or share certain information for treatment, payment or our operations. We are not required to agree. If you pay for a service or health care item out of pocket in full, you can ask us not to share that information with your health insurer, and we will say yes unless a law requires us to share it.</li>
        <li><strong>Get a list of those with whom we have shared information.</strong> Ask for a list (accounting) of the times we have shared your information for six years before the date you ask, who we shared it with and why. We will include all disclosures except those about treatment, payment and health care operations and certain others, such as any you asked us to make. We provide one accounting a year for free and may charge a reasonable, cost-based fee for another within 12 months.</li>
        <li><strong>Get a copy of this notice.</strong> Ask for a paper copy at any time, even if you agreed to receive it electronically.</li>
        <li><strong>Choose someone to act for you.</strong> If you have given someone medical power of attorney, or if someone is your legal guardian, that person can exercise your rights. We will confirm the person has this authority before we take any action.</li>
        <li><strong>Raise a concern if you feel your rights were not respected.</strong> Please contact our office first using the details below. You may also contact the U.S. Department of Health and Human Services, Office for Civil Rights (details below). We will not take action against you for raising a concern.</li>
      </ul>
      <h2>Your choices</h2>
      <p>For certain health information, you can tell us your choices about what we share. In these cases, you have both the right and choice to tell us to:</p>
      <ul>
        <li>Share information with your family, close friends or others involved in your care.</li>
        <li>Share information in a disaster relief situation.</li>
      </ul>
      <p>If you are not able to tell us your preference, for example if you are unconscious, we may share your information if we believe it is in your best interest. We may also share information when needed to lessen a serious and imminent threat to health or safety.</p>
      <p>In these cases we never share your information unless you give us written permission: marketing purposes and sale of your information.</p>
      <h2>Our uses and disclosures</h2>
      <p>We typically use or share your health information in the following ways:</p>
      <ul>
        <li><strong>Treat you.</strong> We can use your health information and share it with other professionals who are treating you (for example, a specialist you are referred to).</li>
        <li><strong>Run our organization.</strong> We can use and share your health information to run our practice, improve your care and contact you when necessary (for example, appointment reminders).</li>
        <li><strong>Bill for your services.</strong> We can use and share your health information to bill and get payment from health plans or other entities.</li>
      </ul>
      <p>We are allowed or required to share your information in other ways — usually in ways that contribute to the public good, such as public health and research — only when we meet the conditions in the law. These include: helping with public health and safety issues (such as preventing disease, reporting suspected abuse, neglect or domestic violence, and preventing or reducing a serious threat to anyone&apos;s health or safety); research; complying with the law, including with the Department of Health and Human Services; responding to organ and tissue donation requests; working with a medical examiner or funeral director; addressing workers&apos; compensation, law enforcement and other government requests; and responding to lawsuits and legal actions such as a court or administrative order or subpoena.</p>
      <h2>Our responsibilities</h2>
      <ul>
        <li>We are required by law to maintain the privacy and security of your protected health information.</li>
        <li>We will let you know promptly if a breach occurs that may have compromised the privacy or security of your information.</li>
        <li>We must follow the duties and privacy practices described in this notice and give you a copy of it.</li>
        <li>We will not use or share your information other than as described here unless you tell us we can in writing. If you tell us we can, you may change your mind at any time by letting us know in writing.</li>
      </ul>
      <p>
        For more information see:{' '}
        <a href="https://www.hhs.gov/hipaa/for-individuals/notice-privacy-practices/index.html" target="_blank" rel="noopener noreferrer">HHS — Notice of Privacy Practices for Protected Health Information</a>.
      </p>
      <h2>Changes to the terms of this notice</h2>
      <p>We can change the terms of this notice, and the changes will apply to all information we have about you. The new notice will be available on request, in our offices and on our website.</p>
      <h2>Website forms</h2>
      <p>Our website forms are for appointment requests only. Please do not send detailed health history or other confidential health information through website forms or email. Website form information is never sent to advertising platforms.</p>
      <ContactBlock heading="Privacy questions and concerns" />
      <p>You may also contact:</p>
      {OCR}
    </>
  );
}

function Accessibility() {
  return (
    <>
      <h2>Accessibility commitment</h2>
      <p>{PRACTICE} wants everyone, including people with disabilities, to be able to use our website and get the information they need about our care. Our goal is to meet the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA, and we keep working to improve.</p>
      <h2>Our approach</h2>
      <ul>
        <li>Pages use headings, labelled form fields, descriptive links and text alternatives for informative images.</li>
        <li>The site can be used with a keyboard. A &ldquo;Skip to content&rdquo; link is available at the top of every page, and menus open with the keyboard and close with the Escape key.</li>
        <li>An accessibility toolbar (the round icon at the side of the screen) lets you increase or decrease text size, switch to grayscale, high or negative contrast or a light background, underline links, use a readable font, reduce motion, add text spacing, and reset these settings.</li>
        <li>Pages respect the &ldquo;reduce motion&rdquo; setting of your device and can be zoomed in the browser.</li>
      </ul>
      <p>Some content comes from other companies, such as Google Maps. We cannot fully control how those services work. If something on them is hard to use, please call us and we will give you the same information another way, such as directions to our offices by phone.</p>
      <p>We know some parts of the website still need improvement, including the color contrast of some buttons. We are working on these items.</p>
      <h2>Need help?</h2>
      <p>If you have trouble using any part of this website, please call the office nearest you. Our team can help you request an appointment, answer questions about our services, and arrange accommodations for your visit.</p>
      <h2>Feedback</h2>
      <p>Please tell us about any barrier you find. It helps us to know the page address, what you were trying to do, and what happened. We read all feedback and use it to make improvements.</p>
      <ContactBlock />
      <h2>Last updated</h2>
      <p>This statement was last updated on November 30, 2026.</p>
    </>
  );
}

function NonDiscrimination() {
  return (
    <>
      <EffectiveDate />
      <p>{PRACTICE} complies with applicable federal civil rights laws and does not discriminate on the basis of race, color, national origin, age, disability or sex. {PRACTICE} does not exclude people or treat them differently because of race, color, national origin, age, disability or sex.</p>
      <h2>Language assistance and auxiliary aids</h2>
      <p>{PRACTICE} provides free help to people so they can communicate with us, such as:</p>
      <ul>
        <li>Free aids and services to people with disabilities, such as qualified sign language interpreters and written information in other formats (large print, audio, accessible electronic formats, other formats).</li>
        <li>Free language services to people whose primary language is not English, such as qualified interpreters and information written in other languages.</li>
      </ul>
      <p>If you need these services, please call our office at <a href={`tel:${MAIN.tel}`}>{MAIN.phone}</a>.</p>
      <p lang="es"><strong>ATENCIÓN:</strong> si habla español, tiene a su disposición servicios gratuitos de asistencia lingüística. Llame al <a href={`tel:${MAIN.tel}`}>{MAIN.phone}</a>.</p>
      <h2>Concerns</h2>
      <p>If you have a concern, please contact our office at <a href={`tel:${MAIN.tel}`}>{MAIN.phone}</a> or visit us at {MAIN.address}. Office hours: {HOURS}.</p>
      <p>You may also contact the U.S. Department of Health and Human Services, Office for Civil Rights:</p>
      {OCR}
      <ContactBlock />
    </>
  );
}

function Disclaimer() {
  return (
    <>
      <EffectiveDate />
      <ul>
        <li>Information on this website is for general education only and is not medical or dental advice.</li>
        <li>It does not replace an exam, diagnosis or treatment plan from a licensed dentist, and it does not create a dentist–patient relationship.</li>
        <li>Do not ignore professional advice or delay care because of something you read on this website.</li>
        <li>Contacting our office through the website, email or forms does not create a patient relationship until an appointment is scheduled and confirmed.</li>
        <li>Treatment options, risks and results vary from person to person. No result is guaranteed.</li>
        <li>Photos, videos and patient stories show individual experiences. They are not a promise of similar results.</li>
        <li>Prices shown on this website are self-pay starting prices. Your exact cost depends on what you need and is confirmed after an exam, before treatment begins. Insurance coverage and benefits vary by plan.</li>
        <li>Information may change and may not cover every situation.</li>
        <li>Links to other websites are provided for convenience. We do not control their content.</li>
        <li><strong>Emergencies:</strong> if you have a medical emergency — such as spreading facial swelling, trouble breathing or swallowing, or bleeding that will not stop — call 911 or go to the nearest emergency room. Do not use website forms or email for urgent needs.</li>
      </ul>
      <ContactBlock />
    </>
  );
}

function Terms() {
  return (
    <>
      <EffectiveDate />
      <h2>Using this website</h2>
      <p>By using this website you agree to these terms. If you do not agree, please do not use the website.</p>
      <h2>General information only</h2>
      <p>Website content is general information, not professional medical or dental advice, and it does not create a patient relationship. In an emergency, call 911. See our <a href="/medical-disclaimer/">Medical and Dental Disclaimer</a>.</p>
      <h2>Appointment requests</h2>
      <p>Submitting a form is a request, not a confirmed appointment. Our team will contact you to confirm. Please do not send detailed health information through website forms.</p>
      <h2>Copyright and content</h2>
      <p>© 2026 {PRACTICE}. All rights reserved where applicable. Third-party materials remain the property of their respective owners. Use of copyrighted materials is subject to applicable laws and licensing terms.</p>
      <h2>Links to other websites</h2>
      <p>Links to other websites are provided for convenience. We do not control those websites and are not responsible for their content or practices.</p>
      <h2>Website provided &ldquo;as is&rdquo;</h2>
      <p>We work to keep the website accurate and available, but it is provided &ldquo;as is&rdquo; and may contain errors or be unavailable at times. To the extent permitted by law, {PRACTICE} is not liable for losses arising from use of the website.</p>
      <h2>Privacy</h2>
      <p>Our <a href="/privacy-policy/">Privacy Policy</a> and <a href="/hipaa-notice-of-privacy-practices/">HIPAA Notice of Privacy Practices</a> explain how we handle information.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the State of New Mexico.</p>
      <h2>Questions</h2>
      <p>If you have a question about these terms, please contact our office first.</p>
      <ContactBlock />
    </>
  );
}

export const POLICIES = {
  '/hipaa-notice-of-privacy-practices/': {
    title: 'HIPAA Notice of Privacy Practices',
    description: 'How Salud Dental Group may use and share your health information, your rights, and how to contact us.',
    Body: Hipaa,
  },
  '/accessibility-policy/': {
    title: 'Accessibility Policy & Statement',
    description: 'Salud Dental Group website accessibility statement, features, and how to get help or give feedback.',
    Body: Accessibility,
  },
  '/notice-of-non-discrimination/': {
    title: 'Notice of Non-Discrimination',
    description: 'Salud Dental Group nondiscrimination notice, free language assistance and auxiliary aids.',
    Body: NonDiscrimination,
  },
  '/medical-disclaimer/': {
    title: 'Medical and Dental Disclaimer',
    description: 'The information on the Salud Dental Group website is general education and not dental advice.',
    Body: Disclaimer,
  },
  '/terms-of-use/': {
    title: 'Terms of Use',
    description: 'Terms for using the Salud Dental Group website.',
    Body: Terms,
  },
};
