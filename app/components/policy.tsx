export type PolicySection = {
  heading: string;
  paragraphs: string[];
};

export function PolicyPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: PolicySection[];
}) {
  return (
    <div className="pb-6 pt-4">
      <section className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          {title}
        </h1>
        <p className="mt-1 text-[#5b7292] dark:text-[#9db8d4]">{intro}</p>
        <p className="mt-1 text-xs text-[#5b7292] dark:text-[#7d9cbd]">
          Last updated: December 10, 2026
        </p>
        <div className="mt-5 space-y-6">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-base font-bold text-[#0a2a52] dark:text-white">
                {s.heading}
              </h2>
              {s.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="mt-1.5 text-sm leading-relaxed text-[#33567d] dark:text-[#cfe4fb]"
                >
                  {p}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
