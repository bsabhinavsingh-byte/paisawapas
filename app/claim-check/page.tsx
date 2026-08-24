'use client';

import { PersistentDisclaimer, SiteFooter, SiteHeader } from '@/components/chrome';
import { ClaimCheck } from '@/components/claim-check';

export default function ClaimCheckPage() {
  return (
    <>
      <div className="print:hidden">
        <SiteHeader showCta={false} />
      </div>
      <main className="flex-1">
        <div className="pw-container-narrow py-8 sm:py-12">
          <ClaimCheck />
        </div>
      </main>
      <div className="print:hidden">
        <PersistentDisclaimer />
        <SiteFooter />
      </div>
    </>
  );
}
