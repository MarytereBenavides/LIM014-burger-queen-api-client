// Flat illustrations drawn for this project. All share a 200 × 200 canvas.
const C = {
  bun: '#F5A331', bunShade: '#DE8517', seed: '#FFF1C9', patty: '#5A2716', pattyTop: '#74361F',
  cheese: '#FFC400', leaf: '#2FAE4E', tomato: '#EB3323', paper: '#FFFFFF', ink: '#0B1033',
  coffee: '#5B2F1B', milk: '#F3D9B8', glass: '#DDF0FF', water: '#7CC4FF', cobalt: '#0044FF',
  ham: '#FF8FA0', orange: '#FF8A1F', yolk: '#FFD600', shade: 'rgba(11,16,51,.12)',
};

// Each layer sits at its own origin so the stack can be composed, and animated, piece by piece.
const LAYER = {
  top: {
    h: 58,
    art: (
      <>
        <path d="M14 48C14 18 50 0 100 0s86 18 86 48c0 6-4 10-10 10H24c-6 0-10-4-10-10Z" fill={C.bun} />
        <path d="M14 46h172v2c0 6-4 10-10 10H24c-6 0-10-4-10-10Z" fill={C.bunShade} />
        {[[62, 20, -20], [96, 11, 0], [132, 19, 18], [80, 32, -8], [114, 31, 10], [154, 34, 26], [44, 35, -26]].map(
          ([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx="6" ry="3.4" fill={C.seed} transform={`rotate(${r} ${x} ${y})`} />,
        )}
      </>
    ),
  },
  leaf: {
    h: 12,
    art: <path d="M6 0h188c4 6-2 14-12 12-8-2-12 4-20 5-9 0-11-6-20-6s-12 7-21 7-12-7-21-7-12 7-21 7-11-6-20-6-11 6-20 6-12-7-20-6C19 13 2 7 6 0Z" fill={C.leaf} />,
  },
  tomato: { h: 12, art: <rect x="18" width="164" height="13" rx="6.5" fill={C.tomato} /> },
  cheese: { h: 7, art: <path d="M12 0h176v5l-34 5-26 20-26-20-40 1-18 12L24 10 12 5Z" fill={C.cheese} /> },
  patty: {
    h: 27,
    art: (
      <>
        <rect x="12" width="176" height="28" rx="13" fill={C.patty} />
        <rect x="20" y="4" width="160" height="7" rx="3.5" fill={C.pattyTop} />
      </>
    ),
  },
  bottom: {
    h: 28,
    art: (
      <>
        <path d="M16 0h168v8c0 13-9 22-22 22H38C25 30 16 21 16 8Z" fill={C.bun} />
        <path d="M17 12h166c-2 11-10 18-21 18H38c-11 0-19-7-21-18Z" fill={C.bunShade} />
      </>
    ),
  },
};

const STACKS = {
  burger: ['top', 'leaf', 'tomato', 'patty', 'cheese', 'bottom'],
  double: ['top', 'leaf', 'cheese', 'patty', 'cheese', 'patty', 'bottom'],
};

// Drawn from the bottom bun up, so cheese drips over whatever is under it.
function Stack({ layers }) {
  const heights = layers.map((name) => LAYER[name].h);
  const total = heights.reduce((a, b) => a + b, 0);
  let y = 100 - total / 2;
  const placed = layers.map((name, i) => {
    const at = y;
    y += heights[i];
    return { name, at, order: layers.length - 1 - i };
  });
  return placed.reverse().map(({ name, at, order }) => (
    <g key={order} transform={`translate(0 ${at})`}>
      <g className="layer" style={{ '--i': order }}>{LAYER[name].art}</g>
    </g>
  ));
}

const Cup = ({ coffee, foam }) => (
  <>
    <ellipse cx="96" cy="170" rx="78" ry="11" fill={C.paper} />
    <path d="M142 84h12a25 25 0 0 1 0 50h-14" fill="none" stroke={C.paper} strokeWidth="12" />
    <path d="M36 66h116v44c0 32-22 54-58 54s-58-22-58-54Z" fill={C.paper} />
    <ellipse cx="94" cy="66" rx="58" ry="15" fill={C.paper} />
    <ellipse cx="94" cy="67" rx="49" ry="10.5" fill={coffee} />
    {foam && <path d="M94 76c-12-5-20-8-17-13 3-4 12-3 17 1 5-4 14-5 17-1 3 5-5 8-17 13Z" fill={C.paper} />}
    <path d="M72 38c-8-8 8-12 0-22M98 38c-8-8 8-12 0-22M124 38c-8-8 8-12 0-22" fill="none" stroke={C.paper} strokeWidth="6" strokeLinecap="round" opacity=".75" />
  </>
);

const Bottle = ({ large, soda }) => {
  const body = soda ? C.tomato : C.glass;
  return (
    <g transform={large ? 'translate(0 2)' : 'translate(24 44) scale(.76)'}>
      <rect x="84" y="4" width="32" height="18" rx="5" fill={soda ? C.ink : C.cobalt} />
      <path d="M86 24h28v18c0 12 26 20 26 44v88c0 11-8 18-18 18H78c-10 0-18-7-18-18V86c0-24 26-32 26-44Z" fill={body} />
      {!soda && <path d="M60 96c14-8 26 6 40 0s26-6 40 0v78c0 11-8 18-18 18H78c-10 0-18-7-18-18Z" fill={C.water} />}
      <rect x="60" y="106" width="80" height="44" fill={C.paper} />
      {soda ? (
        <path d="M60 136c24-22 50 14 80-12v26H60Z" fill={C.yolk} />
      ) : (
        <path d="M100 114c8 10 13 15 13 21a13 13 0 0 1-26 0c0-6 5-11 13-21Z" fill={C.cobalt} />
      )}
      <rect x="70" y="80" width="7" height="100" rx="3.5" fill={C.paper} opacity=".55" />
    </g>
  );
};

const FRIES = [[52, 40, -9], [70, 22, -5], [88, 34, -2], [104, 16, 2], [122, 30, 5], [140, 42, 10], [62, 58, -4], [96, 52, 1], [130, 56, 6]];
const RINGS = [[70, 142, 0], [134, 146, 0], [100, 104, 0]];

const ART = {
  burger: <Stack layers={STACKS.burger} />,
  double: <Stack layers={STACKS.double} />,
  americano: <Cup coffee={C.coffee} />,
  latte: <Cup coffee="#C98B55" foam />,
  toastie: (
    <>
      <path d="M22 150 100 34l78 116Z" fill={C.bunShade} stroke={C.bunShade} strokeWidth="14" strokeLinejoin="round" />
      <path d="M34 140 100 44l66 96Z" fill={C.bun} stroke={C.bun} strokeWidth="6" strokeLinejoin="round" />
      <path d="M74 122 108 74M98 130l30-42M58 134l14-20" stroke={C.bunShade} strokeWidth="7" strokeLinecap="round" />
      <path d="M16 150h168v6l-28 3-22 16-24-16-50 2-16 10-14-12-14-3Z" fill={C.cheese} />
      <path d="M18 150h164v5H18Z" fill={C.ham} />
    </>
  ),
  juice: (
    <>
      <path d="M118 6 104 60" stroke={C.tomato} strokeWidth="9" strokeLinecap="round" />
      <path d="M48 46h104l-12 128c-1 9-8 14-17 14H77c-9 0-16-5-17-14Z" fill={C.glass} />
      <path d="M52 74h96l-9 98c-1 8-7 12-15 12H76c-8 0-14-4-15-12Z" fill={C.orange} />
      <circle cx="150" cy="48" r="29" fill={C.orange} />
      <circle cx="150" cy="48" r="23" fill={C.yolk} />
      <path d="M150 27v42M129 48h42M135 33l30 30M165 33l-30 30" stroke={C.orange} strokeWidth="4" />
      <circle cx="84" cy="112" r="5" fill={C.yolk} /><circle cx="112" cy="140" r="6" fill={C.yolk} /><circle cx="90" cy="156" r="4" fill={C.yolk} />
    </>
  ),
  fries: (
    <>
      {FRIES.map(([x, y, r]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="14" height="100" rx="3" fill={r % 2 ? C.cheese : C.bun} transform={`rotate(${r} ${x + 7} 150)`} />
      ))}
      <path d="M38 88c18 18 106 18 124 0l-13 94c-1 6-5 10-11 10H62c-6 0-10-4-11-10Z" fill={C.paper} />
      <path d="M47 130h106l-7 34H54Z" fill={C.cobalt} />
    </>
  ),
  rings: (
    <>
      {RINGS.map(([x, y]) => (
        <g key={x}>
          <ellipse cx={x} cy={y + 9} rx="42" ry="29" fill="none" stroke={C.bunShade} strokeWidth="21" />
          <ellipse cx={x} cy={y} rx="42" ry="29" fill="none" stroke={C.bun} strokeWidth="21" />
          <path d={`M${x - 38} ${y - 12}q16-17 38-17`} fill="none" stroke={C.seed} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx="100" cy="52" rx="36" ry="24" fill="none" stroke={C.bunShade} strokeWidth="20" />
      <ellipse cx="100" cy="45" rx="36" ry="24" fill="none" stroke={C.bun} strokeWidth="20" />
    </>
  ),
  water: <Bottle />,
  waterLarge: <Bottle large />,
  soda: <Bottle soda />,
  sodaLarge: <Bottle soda large />,
  plate: (
    <>
      <circle cx="100" cy="100" r="80" fill={C.paper} />
      <circle cx="100" cy="100" r="54" fill={C.shade} />
    </>
  ),
};

export const ART_OPTIONS = [
  ['burger', 'Burger'], ['double', 'Double burger'], ['fries', 'Fries'], ['rings', 'Onion rings'],
  ['toastie', 'Toastie'], ['americano', 'Black coffee'], ['latte', 'Coffee with milk'], ['juice', 'Juice'],
  ['water', 'Small water'], ['waterLarge', 'Large water'], ['soda', 'Small soda'], ['sodaLarge', 'Large soda'],
  ['plate', 'Empty plate'],
];

/** Decorative: the product name is always next to it. */
export function FoodArt({ art, image, className = '' }) {
  if (!ART[art] && image) return <img className={`food ${className}`} src={image} alt="" loading="lazy" />;
  return (
    <svg className={`food ${className}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      {ART[art] ?? ART.plate}
    </svg>
  );
}
