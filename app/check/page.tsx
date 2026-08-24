'use client';

import { PersistentDisclaimer, SiteFooter, SiteHeader } from '@/components/chrome';
import { Estimator } from '@/components/estimator';
import { GuideTeaser } from '@/components/trust';

export default function CheckPage() {
  return (
    <>
      <SiteHeader showCta={false} />
      <main className="flex-1">
        <div className="pw-container-narrow py-8 sm:py-12">
          <Estimator />
          <div className="mt-10">
            <GuideTeaser />
          </div>
        </div>
      </main>
      <PersistentDisclaimer />
      <SiteFooter />
    </>
  );
}
