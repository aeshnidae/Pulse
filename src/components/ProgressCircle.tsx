// State
import { useAppStore } from "../state/useAppStore";

// The progress ring has TWO possible sources, resolved here:
//   - A "preview" percent (progressPreviewPercent), set by the future
//     customization UX to visualize where a setting value sits in its
//     range (e.g. scale 1.0 in range 0.5–2.0 → 33%). While a preview is
//     active it wins, so the ring follows the user's tweaking instead of
//     the clock.
//   - The daemon's clock/task progress (progressPercent) otherwise.
// The daemon keeps ticking regardless — the ring simply ignores its
// value while a preview is set. Clearing the preview (null) returns the
// ring to the normal clock/task progress instantly.
export function ProgressCircle() {
  const radius = 120;
  const strokeWidth = 10;

  const previewPercent = useAppStore((state) => state.progressPreviewPercent);
  const progressPercent = useAppStore((state) => state.progressPercent);
  const themeColor = useAppStore((state) => state.appearance.themeColor);

  // Clamp defensively: both sources should already be 0–100, but a bad
  // value must never push the ring past a full circle.
  const percent = Math.min(100, Math.max(0, previewPercent ?? progressPercent));

  const circumference = 2 * Math.PI * radius;
  const progress = (percent / 100) * circumference;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      viewBox="-25 -25 250 250"
      className="absolute -z-1"
    >
      {/* The rotation lives on the CIRCLE, not the <svg> root: `transform`
          on the root element is not spec-valid and is silently ignored by
          some webviews (Linux/WebKitGTK) — which is why the ring started
          at 3 o'clock there. Rotating the circle around its own center
          (100,100) is valid SVG and identical in every renderer: the dash
          start point moves from 3 o'clock to 12 o'clock, clockwise. */}
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="transparent"
        stroke={themeColor}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={circumference - progress}
        strokeLinecap="round"
        transform="rotate(-90 100 100)"
        className="transition-all duration-1000 ease-linear"
      />
    </svg>
  );
}