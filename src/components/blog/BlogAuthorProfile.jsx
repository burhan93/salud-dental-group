// Short doctor/owner profile shown after every blog post (3-4 lines, no "written by"
// or "reviewed by" wording). The site has no blog posts yet; this component is wired
// into BlogPost so every future post gets it automatically.
// Only facts published on the website may be used. Full name, credentials and photo
// of "Dr. Midthana" are NOT on the website yet -> NEEDS CONFIRMATION (docs/APPROVALS.md);
// until confirmed the profile renders without a photo or credentials.
export const DOCTOR = {
  name: 'Dr. Midthana', // NEEDS CONFIRMATION: full name and credentials (e.g. DDS/DMD)
  credentials: '',
  role: 'Dentist',
  photo: null, // NEEDS CONFIRMATION: real photo from the practice
  photoAlt: '',
  fact: 'Dr. Midthana has more than 10 years of experience in dentistry and has cared for Albuquerque-area families with Salud Dental Group since 2017.',
  link: '/about-us/',
};

export default function BlogAuthorProfile({ doctor = DOCTOR }) {
  const name = doctor.credentials ? `${doctor.name}, ${doctor.credentials}` : doctor.name;
  return (
    <aside className="sdg-blog-profile" aria-label="About our dentist">
      {doctor.photo ? <img src={doctor.photo} alt={doctor.photoAlt || `${name}, ${doctor.role} at Salud Dental Group`} width="96" height="96" loading="lazy" /> : null}
      <p><strong>{name}</strong><br />{doctor.role} at Salud Dental Group<br />{doctor.fact}<br /><a href={doctor.link}>Meet {doctor.name}</a></p>
    </aside>
  );
}
