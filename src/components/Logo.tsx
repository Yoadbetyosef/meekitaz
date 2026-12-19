/** The Carat Reign wordmark, set in the site's display face; it takes the colour of the text around it (currentColor).
    The earlier Meekitaz vector wordmark is kept in git history (branch main) and in public/lab/meekitaz-vintage.svg. */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 2141 507" role="img" aria-label="Carat Reign" xmlns="http://www.w3.org/2000/svg">
      <text x="1070" y="390" textAnchor="middle" textLength="2060" lengthAdjust="spacingAndGlyphs" fill="currentColor" style={{ fontFamily: "var(--f-display), serif", fontSize: 420 }}>Carat Reign</text>
    </svg>
  );
}
