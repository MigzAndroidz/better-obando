import React from 'react';
import type {
  ServiceMetadata,
  VerificationStatus,
} from '../../types/serviceMetadata';
import { useBilingual, type Bi } from '../../lib/bilingual';
import {
  Building2,
  Clock,
  Coins,
  Scale,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Phone,
  MapPin,
  ClipboardList,
  type LucideIcon,
} from 'lucide-react';

const COPY = {
  glance: { en: 'At a glance', fil: 'Sa isang tingin' },
  kicker: {
    en: "Citizen's Charter summary",
    fil: "Buod mula sa Citizen's Charter",
  },
  fallbackTitle: { en: 'Service summary', fil: 'Buod ng serbisyo' },
  section: { en: 'Section', fil: 'Seksiyon' },
  office: { en: 'Office in charge', fil: 'Opisinang namamahala' },
  where: { en: 'Where to go', fil: 'Saan pupunta' },
  time: { en: 'Processing time', fil: 'Tagal ng proseso' },
  fee: { en: 'Fee', fil: 'Bayad' },
  receipt: {
    en: 'Pay at the Treasury and keep your official receipt (OR).',
    fil: 'Magbayad sa Treasury at itago ang official receipt (OR).',
  },
  legal: { en: 'Legal basis', fil: 'Batayang legal' },
  source: { en: 'Official source', fil: 'Opisyal na sanggunian' },
  checked: {
    en: 'Last checked against municipal records:',
    fil: 'Huling sinuri sa mga rekord ng munisipyo:',
  },
  law: {
    en: 'Covered by Republic Act No. 11032 (Ease of Doing Business Act)',
    fil: 'Saklaw ng Republic Act No. 11032 (Ease of Doing Business Act)',
  },
};

const STATUS: Record<VerificationStatus, Bi> = {
  VERIFIED: { en: 'Verified', fil: 'Beripikado' },
  'NEEDS CONFIRMATION': {
    en: 'Needs confirmation',
    fil: 'Kailangang kumpirmahin',
  },
  OUTDATED: { en: 'May be outdated', fil: 'Maaaring luma na' },
  'BROKEN SOURCE': { en: 'Source unavailable', fil: 'Hindi maabot ang source' },
  'CONFLICTING SOURCES': {
    en: 'Sources disagree',
    fil: 'Magkakaiba ang mga source',
  },
  'NOT YET VERIFIED': { en: 'Not yet verified', fil: 'Hindi pa beripikado' },
};

function Fact({
  icon: Icon,
  label,
  children,
  note,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
  note?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 gap-3 p-4 sm:p-5">
      <span
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-royal-soft text-royal"
        aria-hidden
      >
        <Icon className="h-[1.125rem] w-[1.125rem]" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm font-bold leading-snug text-ink [overflow-wrap:anywhere]">
          {children}
        </dd>
        {note && (
          <dd className="mt-1 text-xs leading-snug text-muted">{note}</dd>
        )}
      </div>
    </div>
  );
}

interface ServiceSummaryCardProps {
  metadata: ServiceMetadata;
}

export const ServiceSummaryCard: React.FC<ServiceSummaryCardProps> = ({
  metadata,
}) => {
  const { pick } = useBilingual();
  const isVerified = metadata.verificationStatus === 'VERIFIED';
  const status = STATUS[metadata.verificationStatus];

  return (
    <section
      aria-label={pick(COPY.glance)}
      className="mb-8 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm"
    >
      <div className="h-1 bg-sun" aria-hidden />
      <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className="icon-tile icon-tile-sun h-10 w-10 rounded-lg"
            aria-hidden
          >
            <ClipboardList className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-royal">
              {pick(COPY.glance)}
              <span className="font-semibold text-muted">
                {' · '}
                {pick(COPY.kicker)}
              </span>
            </p>
            <h2 className="mt-0.5 font-display text-base font-bold leading-snug text-ink sm:text-lg">
              {metadata.officialTitle || pick(COPY.fallbackTitle)}
            </h2>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              isVerified
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'chip-wait border-sun'
            }`}
          >
            {isVerified ? (
              <CheckCircle className="h-3.5 w-3.5 text-emerald-700" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 text-sun-ink" />
            )}
            {status ? pick(status) : metadata.verificationStatus}
          </span>
          {metadata.charterSection && (
            <span className="rounded-md border border-line bg-subtle px-2.5 py-1 font-mono text-xs text-muted">
              {pick(COPY.section)} {metadata.charterSection}
            </span>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-1 divide-y divide-line border-b border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Fact icon={Coins} label={pick(COPY.fee)} note={pick(COPY.receipt)}>
          {metadata.officialFee}
        </Fact>
        <Fact
          icon={Clock}
          label={pick(COPY.time)}
          note={
            <span className="inline-block rounded bg-royal-soft px-1.5 py-0.5 font-semibold text-royal">
              {metadata.transactionType}
            </span>
          }
        >
          {metadata.processingTime}
        </Fact>
        <Fact icon={Building2} label={pick(COPY.office)}>
          {metadata.responsibleOffice}
        </Fact>
      </dl>

      <div className="grid gap-4 bg-canvas px-4 py-4 text-sm sm:grid-cols-2 sm:px-6">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <MapPin className="h-3.5 w-3.5 text-royal" aria-hidden />
            {pick(COPY.where)}
          </p>
          <p className="mt-1 text-ink">{metadata.officeLocation}</p>
          {metadata.hotline && (
            <p className="mt-1 flex items-start gap-1.5 font-semibold tabular-nums text-link">
              <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              {metadata.hotline}
            </p>
          )}
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Scale className="h-3.5 w-3.5 text-royal" aria-hidden />
            {pick(COPY.legal)}
          </p>
          <p className="mt-1 text-ink [overflow-wrap:anywhere]">
            {metadata.legalBasis}
          </p>
          {metadata.sourceUrl && (
            <a
              href={metadata.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 font-semibold text-link hover:underline"
            >
              <span>{metadata.sourceName || pick(COPY.source)}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-1 border-t border-line px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:px-6">
        <p>
          {pick(COPY.checked)}{' '}
          <strong className="font-semibold text-ink">
            {metadata.lastVerified}
          </strong>
        </p>
        <p>{pick(COPY.law)}</p>
      </div>
    </section>
  );
};
