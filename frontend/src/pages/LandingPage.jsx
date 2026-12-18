import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import DemoBanner from '../components/ui/DemoBanner';
import { ASSETS } from '../data/demoData';
import { useLanguage } from '../context/LanguageContext';

export default function LandingPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-light-primary text-light-on-primary py-8 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5 lg:gap-6">
              <div className="inline-flex items-center gap-2 self-start bg-light-primary-container text-harvest-gold px-3 lg:px-4 py-1 lg:py-1.5 rounded-full lg:border lg:border-light-on-primary-container">
                <span className="material-symbols-outlined text-[16px] lg:text-[18px]" aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-label-sm lg:text-label-md">
                  {t('landing.badge')}
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-primary text-balance">
                {t('landing.heroTitle')}
              </h1>

              <p className="font-body text-body-lg text-light-on-primary-container max-w-prose text-pretty">
                {t('landing.heroDesc')}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 lg:gap-4 pt-1 lg:pt-2">
                <Button to="/register" variant="gold" size="lg">
                  <span>{t('common.getStartedFree')}</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Button>
                <Button to="/profit-comparison" variant="subtle" size="lg">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    calculate
                  </span>
                  <span>{t('landing.seeProfitExample')}</span>
                </Button>
                <Button
                  to="/dashboard"
                  variant="subtle"
                  size="lg"
                  className="md:hidden"
                >
                  <span>{t('landing.openDashboard')}</span>
                </Button>
              </div>

              <div className="hidden sm:grid grid-cols-3 gap-6 pt-4 border-t border-light-primary-container">
                <div>
                  <p className="font-headline text-headline-md text-harvest-gold tabular-nums">
                    {t('landing.stat1Value')}
                  </p>
                  <p className="font-body text-body-md text-light-on-primary-container">
                    {t('landing.stat1Label')}
                  </p>
                </div>
                <div>
                  <p className="font-headline text-headline-md text-harvest-gold tabular-nums">
                    {t('landing.stat2Value')}
                  </p>
                  <p className="font-body text-body-md text-light-on-primary-container">
                    {t('landing.stat2Label')}
                  </p>
                </div>
                <div>
                  <p className="font-headline text-headline-md text-harvest-gold">
                    {t('landing.stat3Value')}
                  </p>
                  <p className="font-body text-body-md text-light-on-primary-container">
                    {t('landing.stat3Label')}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-cream rounded-xl p-2.5 lg:p-3 border border-light-outline-variant text-on-cream">
                <img
                  src={ASSETS.redOnion}
                  alt={t('crops.redOnion')}
                  className="w-full h-44 lg:h-80 object-cover rounded-lg mb-2.5 lg:mb-0"
                />
                <div className="px-1 lg:p-4 flex items-center justify-between gap-2 lg:gap-4">
                  <div>
                    <span className="font-label text-label-md text-light-primary block">
                      {t('landing.heroInsightTitle')}
                    </span>
                    <span className="hidden lg:block font-body text-body-md text-light-on-surface-variant">
                      {t('landing.heroInsightSub')}
                    </span>
                  </div>
                  <Badge tone="gold" className="py-1 px-3 tabular-nums shrink-0">
                    {t('landing.heroNetBadge')}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="bg-cream py-8 lg:py-16 border-b border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-6">
            <div className="max-w-2xl mb-5 lg:mb-10">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-1 lg:mb-2">
                {t('landing.howTitle')}
              </h2>
              <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant">
                {t('landing.howSub')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-6 items-stretch">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 lg:p-6 flex md:flex-col items-start gap-3 h-full">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-md bg-light-secondary-container text-light-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px] lg:text-[26px]" aria-hidden="true">
                    inventory_2
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md lg:text-title-lg text-light-on-surface mb-1">
                    {t('landing.step1Title')}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('landing.step1Desc')}
                  </p>
                </div>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 lg:p-6 flex md:flex-col items-start gap-3 h-full">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-md bg-light-secondary-container text-light-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px] lg:text-[26px]" aria-hidden="true">
                    currency_rupee
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md lg:text-title-lg text-light-on-surface mb-1">
                    {t('landing.step2Title')}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('landing.step2Desc')}
                  </p>
                </div>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 lg:p-6 flex md:flex-col items-start gap-3 h-full">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-md bg-harvest-yellow-container text-on-harvest-yellow-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px] lg:text-[26px]" aria-hidden="true">
                    local_shipping
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md lg:text-title-lg text-light-on-surface mb-1">
                    {t('landing.step3Title')}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('landing.step3Desc')}
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Market Comparison Preview */}
        <section id="market-preview" className="bg-light-surface py-8 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col gap-4 lg:gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-1 lg:mb-2">
                  {t('landing.previewTitle')}
                </h2>
                <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant">
                  {t('landing.previewSub')}
                </p>
              </div>
              <Button
                to="/profit-comparison"
                variant="primary"
                size="md"
                className="hidden md:inline-flex"
              >
                <span>{t('landing.openCalculator')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Button>
            </div>

            <DemoBanner />

            {/* Desktop Table */}
            <div className="hidden md:block w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">
                      {t('landing.colMandi')}
                    </th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">
                      {t('landing.colModal')}
                    </th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">
                      {t('landing.colGross')}
                    </th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">
                      {t('landing.colExpenses')}
                    </th>
                    <th scope="col" className="px-5 py-4 font-label text-label-md text-light-on-surface">
                      {t('landing.colNet')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  <tr className="bg-cream">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="font-title text-title-md text-light-on-surface">
                          Lasalgaon APMC (42 km)
                        </span>
                        <Badge tone="gold">{t('landing.highestProfit')}</Badge>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹2,850 / {t('common.qtl')}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹85,500
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      - ₹3,750
                    </td>
                    <td className="px-5 py-4 font-title text-title-lg text-light-primary tabular-nums">
                      ₹81,750
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-title text-title-md text-light-on-surface">
                      Vashi APMC, Navi Mumbai (185 km)
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹3,020 / {t('common.qtl')}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹90,600
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      - ₹11,850
                    </td>
                    <td className="px-5 py-4 font-title text-title-md text-light-on-surface tabular-nums">
                      ₹78,750
                    </td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-title text-title-md text-light-on-surface">
                      Pune Gultekdi APMC (210 km)
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹2,780 / {t('common.qtl')}
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                      ₹83,400
                    </td>
                    <td className="px-5 py-4 font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      - ₹10,900
                    </td>
                    <td className="px-5 py-4 font-title text-title-md text-light-on-surface tabular-nums">
                      ₹72,500
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Mobile Preview Cards */}
            <div className="flex flex-col gap-3 md:hidden">
              <div className="bg-cream border-2 border-harvest-gold rounded-lg p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-on-cream">
                    Lasalgaon APMC
                  </span>
                  <Badge tone="gold">{t('landing.highestProfit')}</Badge>
                </div>
                <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                  <span>₹2,850/{t('common.qtl')}</span>
                  <span>-₹3,750</span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface">
                    {t('landing.colNet')}
                  </span>
                  <span className="font-title text-title-lg text-light-primary tabular-nums">
                    ₹81,750
                  </span>
                </div>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-light-on-surface">
                    Vashi APMC, Mumbai
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    185 km
                  </span>
                </div>
                <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                  <span>₹3,020/{t('common.qtl')}</span>
                  <span>-₹11,850</span>
                </div>
                <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface">
                    {t('landing.colNet')}
                  </span>
                  <span className="font-title text-title-md text-light-on-surface tabular-nums">
                    ₹78,750
                  </span>
                </div>
              </div>

              <Button to="/profit-comparison" variant="primary" size="lg" className="w-full">
                <span>{t('landing.seeFullComparison')}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Button>
            </div>
          </div>
        </section>

        {/* Platform Features & Benefits */}
        <section
          id="features"
          className="bg-light-surface-container-low py-8 lg:py-16 border-t border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface mb-4 lg:mb-6">
                {t('landing.featuresTitle')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
                  <span className="material-symbols-outlined text-light-primary text-[24px]" aria-hidden="true">
                    analytics
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {t('landing.feat1Title')}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('landing.feat1Desc')}
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
                  <span className="material-symbols-outlined text-light-primary text-[24px]" aria-hidden="true">
                    route
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {t('landing.feat2Title')}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('landing.feat2Desc')}
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
                  <span className="material-symbols-outlined text-light-primary text-[24px]" aria-hidden="true">
                    translate
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {t('landing.feat3Title')}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('landing.feat3Desc')}
                  </p>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
                  <span className="material-symbols-outlined text-light-primary text-[24px]" aria-hidden="true">
                    history
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {t('landing.feat4Title')}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('landing.feat4Desc')}
                  </p>
                </div>
              </div>
            </div>

            <div
              id="benefits"
              className="bg-cream border border-light-outline-variant rounded-xl p-6 lg:p-8 flex flex-col justify-between gap-6"
            >
              <div>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-cream mb-4">
                  {t('landing.benefitsTitle')}
                </h2>
                <ul className="flex flex-col gap-4">
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-light-primary text-[22px] mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-md lg:text-body-lg text-light-on-surface">
                      {t('landing.benefit1')}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-light-primary text-[22px] mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-md lg:text-body-lg text-light-on-surface">
                      {t('landing.benefit2')}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-light-primary text-[22px] mt-0.5" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="font-body text-body-md lg:text-body-lg text-light-on-surface">
                      {t('landing.benefit3')}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-light-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <span className="font-title text-title-md text-light-on-surface">
                  {t('landing.ctaQuestion')}
                </span>
                <Button to="/register" variant="primary" size="lg">
                  <span>{t('common.registerNow')}</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
