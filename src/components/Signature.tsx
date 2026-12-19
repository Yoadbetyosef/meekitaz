/* The Carat Reign handwritten signature: the name in the site's script face, written in from left to right with a soft glow.
   Add the "on" class to write it. (The earlier Meekitaz stroke-by-stroke signature is kept in git history, branch main.) */
export default function Signature({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <svg className={`mk-sig hc${on ? " on" : ""} ${className}`} viewBox="0 0 880 330" role="img" aria-label="Carat Reign">
      <defs><filter id="mkSigGlow" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="3" /></filter></defs>
      <text className="g" x="440" y="225" textAnchor="middle">Carat Reign</text>
      <text className="s" x="440" y="225" textAnchor="middle">Carat Reign</text>
    </svg>
  );
}
