'use client';

import { Bot, Headset, User } from 'lucide-react';
import { stepsByOwner } from '@/lib/work-steps';
import type { WorkOwner } from '@/lib/types';
import { useLang } from './lang-provider';

// The automated / our-team / you split, rendered as three visually distinct
// groups. This component is the product's honesty promise made physical: it
// appears on the landing page before the user searches, and again at the result
// screen when it actually costs them something.
//
// The three groups are never collapsed into "what we do" -- the separation IS
// the message. A user who discovers halfway through that "we handle it" meant
// "you drive to a regional office" has been misled, and this component exists
// so that cannot happen.
//
// It deliberately supplies NO page container and NO horizontal padding. The
// caller owns width, because this renders both inside a wide marketing section
// and inside the narrow wizard column -- a container baked in here overflowed
// the wizard and made the whole page scroll sideways.

const GROUPS: {
  owner: WorkOwner;
  titleKey: string;
  subKey: string;
  pill: string;
  icon: typeof Bot;
  ring: string;
}[] = [
  {
    owner: 'automated',
    titleKey: 'split.automated',
    subKey: 'split.automated.sub',
    pill: 'pw-owner-automated',
    icon: Bot,
    ring: 'border-found-200'
  },
  {
    owner: 'our_team',
    titleKey: 'split.ourteam',
    subKey: 'split.ourteam.sub',
    pill: 'pw-owner-team',
    icon: Headset,
    ring: 'border-pending-200'
  },
  {
    owner: 'you',
    titleKey: 'split.you',
    subKey: 'split.you.sub',
    pill: 'pw-owner-you',
    icon: User,
    ring: 'border-navy-200'
  }
];

// 'columns' gives the landing page three side-by-side cards on desktop.
// 'stacked' keeps one column at every width, for the narrow wizard where three
// columns would be squeezed into roughly 13rem each and read as noise.
export type WorkSplitLayout = 'columns' | 'stacked';

export function WorkSplit({
  showHeading = true,
  layout = 'columns'
}: {
  showHeading?: boolean;
  layout?: WorkSplitLayout;
}) {
  const { lang, t } = useLang();

  return (
    <div>
      {showHeading ? (
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            {t('split.title')}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-navy-600">{t('split.sub')}</p>
        </div>
      ) : null}

      <div className={layout === 'columns' ? 'grid gap-4 md:grid-cols-3' : 'grid gap-4'}>
        {GROUPS.map((group) => {
          const Icon = group.icon;
          const steps = stepsByOwner(group.owner);

          return (
            <div key={group.owner} className={`rounded-card border-2 bg-white p-5 ${group.ring}`}>
              <div className="mb-4 flex items-start gap-3">
                <Icon className="mt-1 h-5 w-5 shrink-0 text-navy-500" aria-hidden="true" />
                <div className="min-w-0">
                  <span className={group.pill}>{t(group.titleKey)}</span>
                  <p className="mt-1.5 text-sm text-navy-500">{t(group.subKey)}</p>
                </div>
              </div>

              <ul className="space-y-4">
                {steps.map((step) => (
                  <li key={step.id}>
                    <p className="text-sm font-semibold text-navy-900">{step.label[lang]}</p>
                    <p className="mt-1 text-sm leading-relaxed text-navy-600">{step.detail[lang]}</p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
