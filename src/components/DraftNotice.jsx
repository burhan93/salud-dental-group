'use client';
// Discreet notice shown ONLY on review/preview hosts, never on the production domain.
import { useEffect, useState } from 'react';

export default function DraftNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(window.location.hostname !== 'www.saluddentalgroupnm.com'); }, []);
  if (!show) return null;
  return (
    <p className="sdg-draft-notice" role="note">
      Review draft: this policy text is pending client approval and legal review before the domain switch.
    </p>
  );
}
