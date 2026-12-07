import ScrollTitle from './ScrollTitle';
export default function CatalogueIntro({ eyebrow, title, subtitle, action }) {
  return (
    // Catalogue pages open on ivory with a gold rule, so the first
    // impression is light; the charcoal bands stay for navigation, footer and
    // the one dark feature section further down the page.
    <section className="border-b border-stone bg-white py-12 dark:border-white/10 dark:bg-charcoal-950 sm:py-16">
      <div className="page-shell flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <span className="block h-px w-14 bg-gold-600 dark:bg-gold-400" aria-hidden="true" />
          <p className="eyebrow mt-5">{eyebrow}</p>
          <ScrollTitle as="h1" className="display-title mt-3 text-charcoal-950 dark:text-ivory">{title}</ScrollTitle>
          <p className="editorial-copy mt-5 !text-charcoal-800/80 dark:!text-ivory/70">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
}
