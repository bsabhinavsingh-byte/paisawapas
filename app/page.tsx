'use client';

import Link from 'next/link';
import { ArrowRight, BadgeIndianRupee, Clock, Landmark, Lock } from 'lucide-react';
import { PersistentDisclaimer, SiteFooter, SiteHeader } from '@/components/chrome';
import { WorkSplit } from '@/components/work-split';
import { GuideTeaser, NeverAsk } from '@/components/trust';
import { useLang } from '@/components/lang-provider';
import { PLANNED_SOURCES } from '@/lib/sources-meta';

// Landing page.
//
// Reframed around the fact that actually sells this product. "₹2 lakh crore
// lies unclaimed" is a newspaper statistic -- true, abstract, and about other
// people. "One in five claims gets rejected" is about the reader, and it is
// precisely the half of the job we do. EPFO's own app already shows a balance
// for free, so leading with discovery was leading with the commodity.
//
// The primary CTA now goes to the estimator, which asks for three numbers and
// no personal data, rather than dropping a stranger straight onto a five-item
// consent form.

const TRUST_ITEMS = [
  { icon: BadgeIndianRupee, titleKey: 'trust.1.title', bodyKey: 'trust.1.body' },
  { icon: Landmark, titleKey: 'trust.2.title', bodyKey: 'trust.2.body' },
  { icon: Lock, titleKey: 'trust.3.title', bodyKey: 'trust.3.body' }
];

export default function LandingPage() {
  const { lang, t } = useLang();

  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-navy-100 bg-gradient-to-b from-navy-50 to-white">
          <div className="pw-container py-14 sm:py-20">
            <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-navy-950 sm:text-5xl">
              {t('hero.headline')}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-navy-700 sm:text-lg">{t('hero.sub')}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/check" className="pw-btn-primary w-full sm:w-auto">
                {t('hero.cta')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {/* The free rejection check is the only thing here that works
                  without any EPFO integration, so it gets equal billing rather
                  than being buried behind the discovery flow. */}
              <Link href="/claim-check" className="pw-btn-secondary w-full sm:w-auto">
                {t('nav.checker')}
              </Link>
            </div>
            <p className="mt-2 text-sm text-navy-500">{t('hero.cta.sub')}</p>

            {/* The statistic carries its source in the open. It is doing real
                persuasive work, so it gets cited rather than asserted. */}
            <figure className="mt-10 max-w-2xl border-l-2 border-danger-200 pl-4">
              <p className="text-lg font-semibold text-navy-800">{t('hero.stat.title')}</p>
              <figcaption className="mt-2 text-xs leading-relaxed text-navy-500">
                {t('hero.stat.note')}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Trust strip */}
        <section id="trust" className="border-b border-navy-100 bg-white">
          <div className="pw-container grid gap-6 py-10 md:grid-cols-3">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.titleKey} className="flex gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-navy-500" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-navy-900">{t(item.titleKey)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-navy-600">{t(item.bodyKey)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* The honest split. Same component and same data as the result screen,
            so the two can never tell different stories. The container lives
            here, not inside WorkSplit -- the wizard renders it at a different
            width. */}
        <section id="how" className="pw-container py-14 sm:py-20">
          <WorkSplit />
        </section>

        {/* Anti-scam. This category has a genuine fraud problem, and a brand
            nobody has heard of has to say out loud what it will never do. */}
        <section className="border-y border-navy-100 bg-navy-50">
          <div className="pw-container py-14">
            <NeverAsk />
            <div className="mt-8">
              <GuideTeaser />
            </div>
          </div>
        </section>

        {/* Coverage. Stated plainly: one source is live, four are not. */}
        <section className="bg-white">
          <div className="pw-container py-14">
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">{t('sources.title')}</h2>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="pw-card border-found-500/30">
                <span className="pw-owner-automated">{t('sources.live')}</span>
                <h3 className="mt-3 text-lg font-semibold text-navy-900">{t('sources.epf.name')}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{t('sources.epf.what')}</p>
                <Link href="/check" className="pw-btn-ghost mt-3 inline-flex px-0">
                  {t('hero.cta')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="pw-card">
                <span className="pw-owner-team">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {t('sources.soon')}
                </span>
                <ul className="mt-3 space-y-3">
                  {PLANNED_SOURCES.map((src) => (
                    <li key={src.id}>
                      <p className="text-sm font-semibold text-navy-900">{src.displayName[lang]}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-navy-600">{src.what[lang]}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PersistentDisclaimer />
      <SiteFooter />
    </>
  );
}
