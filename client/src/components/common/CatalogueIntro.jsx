export default function CatalogueIntro({ eyebrow, title, subtitle, action }) {
  return (
    // Catalogue pages open on porcelain with a brass rule, so the first
    // impression is light; the navy bands stay for navigation, footer and
    // the one dark feature section further down the page.
    <section className="border-b border-mist bg-porcelain py-12 dark:border-white/10 dark:bg-navy-950 sm:py-16">
      <div className="page-shell flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <span className="block h-px w-14 bg-brass-600 dark:bg-brass-400" aria-hidden="true" />
          <p className="eyebrow mt-5">{eyebrow}</p>
          <h1 className="display-title mt-3 text-navy-950 dark:text-porcelain">{title}</h1>
          <p className="editorial-copy mt-5 !text-navy-800/70 dark:!text-porcelain/70">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
}
