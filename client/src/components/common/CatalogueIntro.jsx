export default function CatalogueIntro({ eyebrow, title, subtitle, action }) {
  return (
    <section className="bg-navy-950 py-14 text-white sm:py-20">
      <div className="page-shell flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="eyebrow !text-brass-300">{eyebrow}</p>
          <h1 className="display-title mt-3">{title}</h1>
          <p className="editorial-copy mt-5 !text-porcelain/70">{subtitle}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
}
