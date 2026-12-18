import { useId } from "react";

const layouts = [
  [
    [38, 136],
    [109, 136],
    [109, 62],
    [183, 62],
    [183, 136],
    [256, 136],
    [326, 136],
  ],
  [
    [43, 75],
    [115, 120],
    [184, 65],
    [212, 157],
    [314, 84],
    [300, 161],
  ],
  [
    [38, 110],
    [119, 58],
    [119, 161],
    [216, 110],
    [316, 110],
  ],
  [
    [46, 108],
    [151, 108],
    [284, 46],
    [284, 108],
    [284, 170],
  ],
  [
    [36, 158],
    [121, 158],
    [121, 102],
    [207, 102],
    [207, 48],
    [322, 48],
  ],
  [
    [40, 112],
    [132, 112],
    [224, 112],
    [316, 112],
  ],
  Array.from({ length: 12 }, (_, i) => [
    57 + 82 * (i % 4),
    54 + 55 * Math.floor(i / 4),
  ]),
];
const routes = [
  [[0, 1, 2, 3, 4, 5, 6]],
  [
    [0, 1, 2],
    [3, 5],
  ],
  [
    [0, 1, 3],
    [0, 2, 3],
  ],
  [
    [0, 1],
    [1, 2],
    [1, 3],
    [1, 4],
  ],
  [[0, 1, 2, 3, 4, 5]],
  [[0, 1, 2, 3]],
  [[2, 6, 10]],
];
const icons = [
  "M-8 -5H8M-8 0H3M-8 5H6",
  "M-8 -7H-1V0H-8ZM2 1H9V8H2Z",
  "M-8 6V1M0 6V-7M8 6V-3",
  "M-8 0H0V-7H8M0 0V7H8",
];
export function Diagram({ mode }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pts = layouts[mode];
  function tilt(e) {
    if (
      e.pointerType !== "mouse" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const el = e.currentTarget,
      r = el.getBoundingClientRect();
    el.style.setProperty(
      "--shift",
      ((e.clientX - r.left) / r.width - 0.5) * 12 + "px",
    );
  }
  return (
    <svg
      key={mode}
      viewBox="0 0 360 210"
      aria-hidden="true"
      className="plot"
      onPointerMove={tilt}
      onPointerLeave={(e) => e.currentTarget.style.removeProperty("--shift")}
    >
      <defs>
        <linearGradient id={id + "glass"} x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".55" stopColor="#f7f8f4" />
          <stop offset="1" stopColor="#7acdc7" stopOpacity=".65" />
        </linearGradient>
        <linearGradient id={id + "edge"}>
          <stop stopColor="#7acdc7" />
          <stop offset=".49" stopColor="#fff" />
          <stop offset=".51" stopColor="#7acdc7" />
          <stop offset="1" stopColor="#171a21" />
        </linearGradient>
        <path
          id={id + "tile"}
          d="M-26 -2L-4 -14Q0 -16 4 -14L26 -2Q30 0 26 2L4 14Q0 16 -4 14L-26 2Q-30 0 -26 -2Z"
        />
      </defs>
      {pts.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y + 13})`}>
          <use
            href={"#" + id + "tile"}
            fill="#171a21"
            opacity=".18"
            style={{ filter: "blur(4px)" }}
          />
          <use
            href={"#" + id + "tile"}
            fill="none"
            stroke="#7acdc7"
            opacity=".55"
            strokeWidth=".8"
          />
        </g>
      ))}
      {routes[mode].map((route, i) => {
        const d = route
          .map((n, j) => (j ? "L" : "M") + pts[n].join(" "))
          .join(" ");
        return (
          <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d} stroke="#7acdc7" opacity=".24" strokeWidth="5" />
            <path
              d={d}
              stroke="#171a21"
              strokeWidth="1.15"
              pathLength="1"
              className="line"
            />
            <path
              d={d}
              stroke="#7acdc7"
              strokeWidth="2.8"
              pathLength="100"
              className="signal"
            />
          </g>
        );
      })}
      {pts.map(([x, y], i) => {
        const active = mode === 6 ? i % 4 === 2 : i === pts.length - 1;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path
              d="M-28 0V6L0 21L28 6V0Z"
              fill={`url(#${id}edge)`}
              stroke="#171a21"
              strokeWidth=".6"
            />
            <use href={"#" + id + "tile"} fill="#171a21" stroke="#171a21" />
            <g
              className="floatTile"
              style={{ animationDelay: i * 0.055 + "s" }}
            >
              <path
                d="M-28 -9V-5L0 10L28 -5V-9Z"
                fill="#7acdc7"
                opacity=".82"
              />
              <use
                href={"#" + id + "tile"}
                y="-9"
                fill={active ? "#7acdc7" : `url(#${id}glass)`}
                stroke={active ? "#171a21" : "#7acdc7"}
                strokeWidth=".9"
              />
              <path
                d={active ? "M-8 0L-2 6L9 -6" : icons[i % 4]}
                transform="translate(0 -9) matrix(.86 .47 -.86 .47 0 0)"
                stroke="#171a21"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {active && (
                <g fill="none" stroke="#7acdc7">
                  <ellipse cy="-9" rx="34" ry="20" opacity=".6" />
                  <ellipse
                    cy="-9"
                    rx="34"
                    ry="20"
                    strokeDasharray="23 64"
                    strokeWidth="2"
                    className="orbit"
                  />
                </g>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
