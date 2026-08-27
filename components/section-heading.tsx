export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'start',
}: {
  eyebrow: string
  title: string
  description?: string
  align?: 'start' | 'center'
}) {
  const centered = align === 'center'

  return (
    <div
      className={
        centered
          ? 'mx-auto flex max-w-2xl flex-col items-center gap-4 text-center'
          : 'flex max-w-2xl flex-col gap-4'
      }
    >
      <span className="flex items-center gap-2.5 font-mono text-[0.65rem] tracking-[0.2em] text-primary uppercase">
        <span aria-hidden="true" className="h-px w-6 bg-primary/50" />
        {eyebrow}
      </span>
      <h2 className="font-display text-3xl leading-tight font-semibold tracking-tighter text-balance sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="text-base leading-relaxed text-muted-foreground text-pretty">
          {description}
        </p>
      ) : null}
    </div>
  )
}
