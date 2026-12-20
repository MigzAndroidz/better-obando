import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Landmark,
  Building2,
  Star,
  Users,
  Mail,
  Phone,
  Clock,
  ArrowRight,
  ExternalLink,
  FileText,
  Coins,
  Briefcase,
  Compass,
  HeartPulse,
  Trees,
  ShieldAlert,
  Home,
  Fish,
  Calculator,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import {
  EXECUTIVE_OFFICIALS,
  LEGISLATIVE_MEMBERS,
  MUNICIPAL_OFFICES,
  type MunicipalOffice,
} from '../../data/officials';

export default function GovernmentStructureView() {
  const { t } = useTranslation('common');
  const getOfficeIcon = (iconName: string) => {
    switch (iconName) {
      case 'FileText':
        return <FileText className="h-6 w-6 text-white" />;
      case 'Coins':
        return <Coins className="h-6 w-6 text-white" />;
      case 'Building2':
        return <Building2 className="h-6 w-6 text-white" />;
      case 'Briefcase':
        return <Briefcase className="h-6 w-6 text-white" />;
      case 'Users':
        return <Users className="h-6 w-6 text-white" />;
      case 'Compass':
        return <Compass className="h-6 w-6 text-white" />;
      case 'HeartPulse':
        return <HeartPulse className="h-6 w-6 text-white" />;
      case 'Trees':
        return <Trees className="h-6 w-6 text-white" />;
      case 'ShieldAlert':
        return <ShieldAlert className="h-6 w-6 text-white" />;
      case 'Home':
        return <Home className="h-6 w-6 text-white" />;
      case 'Fish':
        return <Fish className="h-6 w-6 text-white" />;
      case 'Calculator':
        return <Calculator className="h-6 w-6 text-white" />;
      default:
        return <Building2 className="h-6 w-6 text-white" />;
    }
  };

  return (
    <div className="pb-16 space-y-16">
      {/* 1. Header / Hero Section */}
      <section className="text-center pt-6 sm:pt-10 pb-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-subtle text-link border border-line mb-4 shadow-xs">
          <Landmark className="h-3.5 w-3.5 text-link" />
          <span>Government Structure</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-ink tracking-tight">
          Government Structure & Officials
        </h1>

        <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto mt-3 leading-relaxed">
          Meet the leadership, legislative council, and administrative offices
          serving the Municipality of Obando, Bulacan.
        </p>

        {/* Quick jump anchor navigation pills */}
        <div className="flex flex-wrap justify-center gap-2.5 mt-6">
          <a
            href="#executive"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-royal hover:text-link"
          >
            <Star className="h-3.5 w-3.5 text-accent-700" />
            Executive Branch
          </a>
          <a
            href="#legislative"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-royal hover:text-link"
          >
            <Landmark className="h-3.5 w-3.5 text-link" />
            Legislative Council
          </a>
          <a
            href="#offices"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-royal hover:text-link"
          >
            <Building2 className="h-3.5 w-3.5 text-link" />
            Key Municipal Offices
          </a>
          <Link
            to="/government/transparency-documents/citizens-charter"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-royal bg-subtle px-4 text-sm font-semibold text-link"
          >
            <FileText className="h-3.5 w-3.5 text-link" />
            Citizen's Charter
          </Link>
          <Link
            to="/transparency"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-royal bg-subtle px-4 text-sm font-semibold text-link"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-link" />
            {t('navbar.transparency', 'Audits, Budget & Projects')}
          </Link>
        </div>
      </section>

      {/* 2. Executive Branch Section */}
      <section id="executive" className="scroll-mt-24">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-royal-dark text-accent-400 border border-royal-dark shadow-xs mb-3">
            <Star className="h-3.5 w-3.5 fill-accent-400 text-accent-400" />
            <span>Executive Branch</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-ink">
            Executive Branch
          </h2>
          <p className="text-sm text-muted mt-1 max-w-xl mx-auto">
            The executive officials leading the governance and frontline public
            administration of Obando
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {EXECUTIVE_OFFICIALS.map(official => {
            const isMayor = official.id === 'mayor';
            return (
              <div
                key={official.id}
                className="rounded-2xl border border-line shadow-sm hover:shadow-md transition-all overflow-hidden bg-surface flex flex-col justify-between"
              >
                {/* Header Banner */}
                <div className="bg-royal-dark p-6 text-center text-on-royal">
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-white border border-white/20 mb-2.5">
                    {official.roleBadge}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {official.honorific} {official.name}
                  </h3>
                  <p className="text-xs text-white/80 mt-1 max-w-md mx-auto line-clamp-2">
                    {official.description}
                  </p>
                </div>

                {/* Body Details */}
                <div className="p-6 space-y-3 bg-surface flex-grow flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <a
                      href={`mailto:${official.email}`}
                      className="bg-subtle hover:bg-subtle border border-line hover:border-royal rounded-xl p-3.5 flex items-center gap-3 text-sm text-muted hover:text-link transition-colors group"
                    >
                      <div className="p-1.5 rounded-lg bg-surface border border-line text-link group-hover:bg-royal group-hover:text-white transition-colors shrink-0">
                        <Mail className="h-4 w-4" />
                      </div>
                      <span className="font-medium truncate">
                        {official.email}
                      </span>
                    </a>

                    <a
                      href={`tel:${official.phone.replace(/[^0-9]/g, '')}`}
                      className="bg-subtle hover:bg-subtle border border-line hover:border-royal rounded-xl p-3.5 flex items-center gap-3 text-sm text-muted hover:text-link transition-colors group"
                    >
                      <div className="p-1.5 rounded-lg bg-surface border border-line text-link group-hover:bg-royal group-hover:text-white transition-colors shrink-0">
                        <Phone className="h-4 w-4" />
                      </div>
                      <span className="font-medium">{official.phone}</span>
                    </a>

                    <div className="bg-subtle border border-line rounded-xl p-3.5 flex items-center gap-3 text-sm text-muted">
                      <div className="p-1.5 rounded-lg bg-surface border border-line text-link shrink-0">
                        <Clock className="h-4 w-4" />
                      </div>
                      <span className="font-medium">{official.hours}</span>
                    </div>
                  </div>

                  {official.departmentSlug && (
                    <div className="pt-3 border-t border-line mt-4">
                      <Link
                        to={official.departmentSlug}
                        className="text-xs font-bold text-link hover:text-link inline-flex items-center justify-between w-full p-2 rounded-lg hover:bg-subtle transition-colors"
                      >
                        <span>
                          {isMayor
                            ? 'Executive Mandate & Priorities'
                            : 'Legislative Overview & Sessions'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Legislative Branch Section */}
      <section id="legislative" className="scroll-mt-24">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-royal-dark text-white border border-royal-dark shadow-xs mb-3">
            <Landmark className="h-3.5 w-3.5 text-accent-400" />
            <span>Legislative Branch</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-ink">
            Sangguniang Bayan Members
          </h2>
          <p className="text-sm text-muted mt-1 max-w-xl mx-auto">
            The municipal councilors enacting ordinances and serving the people
            of Obando
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LEGISLATIVE_MEMBERS.map(member => {
            const isAbc = member.badgeType === 'abc';
            const isSk = member.badgeType === 'sk';

            return (
              <div
                key={member.id}
                className={`bg-surface rounded-2xl p-5 border border-line shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                  isAbc
                    ? 'border-l-4 border-l-emerald-600'
                    : isSk
                      ? 'border-l-4 border-l-amber-500'
                      : 'border-l-4 border-l-primary-600'
                }`}
              >
                <div>
                  <h3 className="font-bold text-ink text-base sm:text-lg leading-snug">
                    {member.name}
                  </h3>

                  <div className="mt-2">
                    {isAbc ? (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                        {member.roleBadge}
                      </span>
                    ) : isSk ? (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/60">
                        {member.roleBadge}
                      </span>
                    ) : (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-subtle text-link border border-line">
                        {member.roleBadge}
                      </span>
                    )}
                  </div>
                </div>

                {member.committee && (
                  <p className="text-xs text-muted mt-4 pt-3 border-t border-line leading-relaxed">
                    {member.committee}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Municipal Offices / Department Heads Section */}
      <section id="offices" className="scroll-mt-24">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-royal-dark text-white border border-royal-dark shadow-xs mb-3">
            <Building2 className="h-3.5 w-3.5 text-accent-400" />
            <span>Municipal Offices</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-ink">
            Department Heads & Key Offices
          </h2>
          <p className="text-sm text-muted mt-1 max-w-xl mx-auto">
            Municipal departments and regulatory frontline offices providing
            direct public services
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MUNICIPAL_OFFICES.map((office: MunicipalOffice) => (
            <div
              key={office.id}
              className="flex bg-surface rounded-2xl border border-line shadow-xs hover:shadow-md transition-all overflow-hidden group"
            >
              {/* Left Vertical Icon Strip */}
              <div className="flex w-14 shrink-0 items-center justify-center bg-royal-dark sm:w-16">
                {getOfficeIcon(office.iconName)}
              </div>

              {/* Right Content Area */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-ink text-base leading-snug group-hover:text-link transition-colors">
                    {office.name}
                  </h3>
                  <p className="text-xs text-muted mt-1 leading-relaxed line-clamp-2">
                    {office.description}
                  </p>
                </div>

                <div className="mt-3.5 pt-3 border-t border-line space-y-1.5 text-xs text-muted">
                  <div className="flex items-center gap-1.5 truncate">
                    <Phone className="h-3.5 w-3.5 text-link shrink-0" />
                    <span>{office.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3.5 w-3.5 text-link shrink-0" />
                    <span className="truncate">{office.email}</span>
                  </div>

                  <div className="pt-2">
                    <Link
                      to={office.serviceLink}
                      className="inline-flex items-center gap-1 text-xs font-bold text-link hover:text-link transition-colors"
                    >
                      <span>→ {office.serviceLinkText}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Civic Accountability & Transparency Notice */}
      <section className="on-royal flex flex-col items-center justify-between gap-6 rounded-3xl bg-royal p-6 text-on-royal sm:p-8 md:flex-row">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-accent-500/20 text-accent-400 border border-accent-400/30 mb-3">
            <ShieldCheck className="h-4 w-4" />
            <span>Civic Integrity & Public Service</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold">
            Obando Citizen's Charter & Full Disclosure
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-on-royal/80 sm:text-base">
            All municipal procedures, statutory turnaround times, and official
            fees comply with RA 11032 (Ease of Doing Business and Efficient
            Government Service Delivery Act) and the DILG Full Disclosure
            Policy.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link
            to="/government/transparency-documents/citizens-charter"
            className="btn btn-solid"
          >
            <span>Citizen's Charter</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
          <a
            href="https://obando.gov.ph"
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline"
          >
            <span>Official Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
