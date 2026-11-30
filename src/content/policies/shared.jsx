// Shared facts and blocks for the policy pages. Every value below was verified on
// the original website (docs/client.md). Unverified items are NOT shown publicly;
// they are listed in docs/APPROVALS.md as NEEDS CONFIRMATION.

export const EFFECTIVE_DATE = 'November 30, 2026';
export const PRACTICE = 'Salud Dental Group';
export const STATE = 'New Mexico';

export const OFFICES = [
  { name: 'Albuquerque (main office)', address: '3803 Atrisco Dr NW Ste D, Albuquerque, NM 87120', phone: '(505) 833-1550', tel: '+1-505-833-1550' },
  { name: 'Bernalillo', address: '510 NM-528 I, Bernalillo, NM 87004', phone: '(505) 456-4848', tel: '+1-505-456-4848' },
  { name: 'Chaparral', address: '320 McCombs Rd, Chaparral, NM 88081', phone: '(575) 448-4848', tel: '+1-575-448-4848' },
];
export const HOURS = 'Monday to Friday 8 AM to 5 PM, Saturday 8 AM to 2 PM, closed Sunday';
export const MAIN = OFFICES[0];

export function EffectiveDate() {
  return (
    <p>
      <strong>Effective date: {EFFECTIVE_DATE}</strong>
      <br />
      We may update this policy from time to time. The effective date above shows when it last changed.
    </p>
  );
}

// Every policy ends with the office's real name, address and phone numbers.
// No email address is published on the website, so none is listed (NEEDS CONFIRMATION).
export function ContactBlock({ heading = 'Contact us' }) {
  return (
    <>
      <h2>{heading}</h2>
      <p>
        <strong>{PRACTICE}</strong>
        {OFFICES.map((o) => (
          <span key={o.name}>
            <br />
            {o.name}: {o.address} — <a href={`tel:${o.tel}`}>{o.phone}</a>
          </span>
        ))}
        <br />
        Office hours: {HOURS}.
        <br />
        You can also reach us through our <a href="/contact-us/">contact page</a>.
      </p>
    </>
  );
}
