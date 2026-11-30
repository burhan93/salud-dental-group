'use client';
// Client behaviour of the original WordPress/Divi site, re-implemented in native
// JavaScript (no jQuery). Each module enhances the server-rendered markup after
// hydration, mirroring what Divi, Divi Essential, Contact Form 7 and the
// One Click Accessibility plugin did on the original pages.
import { useEffect } from 'react';
import { initSite } from '../scripts/site';

export default function SiteScripts({ linkOptions }) {
  useEffect(() => {
    initSite({ linkOptions });
  }, [linkOptions]);
  return null;
}
