'use client';

import { PersistentDisclaimer, SiteFooter, SiteHeader } from '@/components/chrome';
import { ConnectUanWizard } from '@/components/connect-uan-wizard';

export default function ConnectUanPage() {
  return (
    <>
      <SiteHeader showCta={false} />
      <main className="flex-1">
        <ConnectUanWizard />
      </main>
      <PersistentDisclaimer />
      <SiteFooter />
    </>
  );
}
