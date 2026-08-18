function AdFrame({
  src,
  width,
  height,
  className = "",
}: {
  src: string;
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <iframe
      title="Advertisement"
      src={src}
      width={width}
      height={height}
      className={`border-0 bg-transparent ${className}`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}

/** Isolated iframes so invoke.js cannot wipe the app. */
export function AdSkyScraper({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      <AdFrame src="/ads/skyscraper.html" width={160} height={600} />
      <AdFrame src="/ads/skyscraper-300.html" width={160} height={300} />
    </div>
  );
}
