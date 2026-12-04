import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

/** Line icons from the prototype (js/mobile/app.js `P`), 24×24 viewBox, stroke 1.75. */
export type IconName =
  | 'home'
  | 'grid'
  | 'cart'
  | 'pkg'
  | 'user'
  | 'bell'
  | 'pin'
  | 'down'
  | 'search'
  | 'camera'
  | 'fwd'
  | 'share'
  | 'coins'
  | 'bolt'
  | 'trend'
  | 'heart'
  | 'plus'
  | 'star'
  | 'truck'
  | 'cash'
  | 'ret'
  | 'verified'
  | 'back'
  | 'filter'
  | 'sort'
  | 'list'
  | 'x'
  | 'minus'
  | 'check'
  | 'shield'
  | 'store'
  | 'card'
  | 'link'
  | 'mega'
  | 'zoom'
  | 'sparkle'
  | 'rocket'
  | 'dash'
  | 'eye'
  | 'medal'
  | 'crown'
  | 'clock'
  | 'wallet'
  | 'bag2'
  | 'tap'
  | 'target'
  | 'chart'
  | 'table'
  | 'out'
  | 'copy'
  | 'download'
  | 'lock'
  | 'calendar'
  | 'doc'
  | 'alert';

type Props = {
  name: IconName;
  size?: number;
  color: string;
  fill?: string;
  strokeWidth?: number;
};

export function Icon({ name, size = 24, color, fill = 'none', strokeWidth = 1.75 }: Props) {
  const p = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' ? <Path {...p} d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /> : null}
      {name === 'grid' ? (
        <>
          <Rect {...p} x={3} y={3} width={7} height={7} rx={1.5} />
          <Rect {...p} x={14} y={3} width={7} height={7} rx={1.5} />
          <Rect {...p} x={3} y={14} width={7} height={7} rx={1.5} />
          <Rect {...p} x={14} y={14} width={7} height={7} rx={1.5} />
        </>
      ) : null}
      {name === 'cart' ? (
        <>
          <Circle {...p} cx={9} cy={20} r={1.5} />
          <Circle {...p} cx={18} cy={20} r={1.5} />
          <Path {...p} d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6" />
        </>
      ) : null}
      {name === 'pkg' ? (
        <>
          <Path {...p} d="M21 8 12 3 3 8v8l9 5 9-5z" />
          <Path {...p} fill="none" d="m3 8 9 5 9-5M12 13v8" />
        </>
      ) : null}
      {name === 'user' ? (
        <>
          <Circle {...p} cx={12} cy={8} r={4} />
          <Path {...p} d="M4 21a8 8 0 0 1 16 0" />
        </>
      ) : null}
      {name === 'bell' ? (
        <>
          <Path {...p} d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
          <Path {...p} d="M10 21h4" />
        </>
      ) : null}
      {name === 'pin' ? (
        <>
          <Path {...p} d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
          <Circle {...p} cx={12} cy={9.5} r={2.5} />
        </>
      ) : null}
      {name === 'down' ? <Path {...p} d="m6 9 6 6 6-6" /> : null}
      {name === 'search' ? (
        <>
          <Circle {...p} cx={11} cy={11} r={7} />
          <Path {...p} d="m20 20-3.5-3.5" />
        </>
      ) : null}
      {name === 'camera' ? (
        <>
          <Path {...p} d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <Circle {...p} cx={12} cy={13} r={3.5} />
        </>
      ) : null}
      {name === 'fwd' ? <Path {...p} d="m15 6-6 6 6 6" /> : null}
      {name === 'share' ? (
        <>
          <Circle {...p} cx={18} cy={5} r={3} />
          <Circle {...p} cx={6} cy={12} r={3} />
          <Circle {...p} cx={18} cy={19} r={3} />
          <Path {...p} d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </>
      ) : null}
      {name === 'coins' ? (
        <>
          <Ellipse {...p} cx={9} cy={7} rx={6} ry={3} />
          <Path {...p} d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7" />
          <Path {...p} d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.7-2.7-3-6-3" />
        </>
      ) : null}
      {name === 'bolt' ? <Path {...p} d="M13 2 4 14h7l-1 8 9-12h-7z" /> : null}
      {name === 'trend' ? <Path {...p} d="m3 17 6-6 4 4 8-8M15 7h6v6" /> : null}
      {name === 'heart' ? (
        <Path {...p} d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
      ) : null}
      {name === 'plus' ? <Path {...p} d="M12 5v14M5 12h14" /> : null}
      {name === 'back' ? <Path {...p} d="m9 6 6 6-6 6" /> : null}
      {name === 'filter' ? <Path {...p} d="M4 6h16M7 12h10M10 18h4" /> : null}
      {name === 'sort' ? <Path {...p} d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" /> : null}
      {name === 'list' ? (
        <>
          <Path {...p} d="M9 6h11M9 12h11M9 18h11" />
          <Circle {...p} cx={4.5} cy={6} r={1} />
          <Circle {...p} cx={4.5} cy={12} r={1} />
          <Circle {...p} cx={4.5} cy={18} r={1} />
        </>
      ) : null}
      {name === 'x' ? <Path {...p} d="M6 6l12 12M18 6 6 18" /> : null}
      {name === 'minus' ? <Path {...p} d="M5 12h14" /> : null}
      {name === 'sparkle' ? (
        <Path {...p} d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
      ) : null}
      {name === 'rocket' ? (
        <>
          <Path {...p} d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 12a12 12 0 0 1 11-9 12 12 0 0 1-9 11z" />
          <Path {...p} d="M9 12l3 3M15 9h.01" />
        </>
      ) : null}
      {name === 'eye' ? (
        <>
          <Path {...p} d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
          <Circle {...p} cx={12} cy={12} r={3} />
        </>
      ) : null}
      {name === 'medal' ? (
        <>
          <Circle {...p} cx={12} cy={14} r={6} />
          <Path {...p} d="M8 3h8l-2 5h-4z" />
          <Path {...p} d="m12 11 1 2 2 .3-1.5 1.4.4 2.1L12 16l-1.9 1 .4-2.1L9 13.3l2-.3z" />
        </>
      ) : null}
      {name === 'crown' ? <Path {...p} d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" /> : null}
      {name === 'clock' ? (
        <>
          <Circle {...p} cx={12} cy={12} r={9} />
          <Path {...p} d="M12 7v5l3 2" />
        </>
      ) : null}
      {name === 'wallet' ? (
        <>
          <Path {...p} d="M3 7a2 2 0 0 1 2-2h13v4" />
          <Rect {...p} x={3} y={7} width={18} height={13} rx={2} />
          <Path {...p} d="M16 13.5h2" />
        </>
      ) : null}
      {name === 'bag2' ? (
        <>
          <Path {...p} d="M5 8h14l-1 12H6z" />
          <Path {...p} d="M9 8V6a3 3 0 0 1 6 0v2" />
        </>
      ) : null}
      {name === 'tap' ? (
        <Path
          {...p}
          d="M9 11V5a2 2 0 0 1 4 0v6M13 10a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v4a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-2.7L5 15a2 2 0 0 1 3-2.6L9 13"
        />
      ) : null}
      {name === 'target' ? (
        <>
          <Circle {...p} cx={12} cy={12} r={9} />
          <Circle {...p} cx={12} cy={12} r={5} />
          <Circle {...p} cx={12} cy={12} r={1} />
        </>
      ) : null}
      {name === 'chart' ? <Path {...p} d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> : null}
      {name === 'table' ? (
        <>
          <Rect {...p} x={3} y={4} width={18} height={16} rx={2} />
          <Path {...p} d="M3 10h18M9 10v10" />
        </>
      ) : null}
      {name === 'out' ? <Path {...p} d="M7 17 17 7M8 7h9v9" /> : null}
      {name === 'copy' ? (
        <>
          <Rect {...p} x={8} y={8} width={12} height={12} rx={2} />
          <Path {...p} d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
        </>
      ) : null}
      {name === 'download' ? <Path {...p} d="M12 4v11M7 10l5 5 5-5M5 20h14" /> : null}
      {name === 'lock' ? (
        <>
          <Rect {...p} x={5} y={11} width={14} height={10} rx={2} />
          <Path {...p} d="M8 11V7a4 4 0 0 1 8 0v4" />
        </>
      ) : null}
      {name === 'calendar' ? (
        <>
          <Rect {...p} x={3} y={5} width={18} height={16} rx={2} />
          <Path {...p} d="M3 10h18M8 3v4M16 3v4" />
        </>
      ) : null}
      {name === 'doc' ? <Path {...p} d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6" /> : null}
      {name === 'alert' ? <Path {...p} d="M12 3 2 20h20zM12 10v4M12 17v.01" /> : null}
      {name === 'dash' ? (
        <>
          <Rect {...p} x={3} y={3} width={8} height={9} rx={1.5} />
          <Rect {...p} x={13} y={3} width={8} height={5} rx={1.5} />
          <Rect {...p} x={13} y={10} width={8} height={11} rx={1.5} />
          <Rect {...p} x={3} y={14} width={8} height={7} rx={1.5} />
        </>
      ) : null}
      {name === 'check' ? <Path {...p} d="m5 12 5 5 9-10" /> : null}
      {name === 'shield' ? (
        <>
          <Path {...p} d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" />
          <Path {...p} d="m9 12 2 2 4-4" />
        </>
      ) : null}
      {name === 'store' ? (
        <>
          <Path
            {...p}
            d="M4 9 5.5 4h13L20 9M4 9h16v11H4zM4 9a3 3 0 0 0 5.3 1.9A3 3 0 0 0 12 12a3 3 0 0 0 2.7-1.1A3 3 0 0 0 20 9"
          />
          <Path {...p} d="M10 20v-5h4v5" />
        </>
      ) : null}
      {name === 'card' ? (
        <>
          <Rect {...p} x={2} y={5} width={20} height={14} rx={2} />
          <Path {...p} d="M2 10h20M6 15h4" />
        </>
      ) : null}
      {name === 'link' ? (
        <>
          <Path {...p} d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
          <Path {...p} d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </>
      ) : null}
      {name === 'mega' ? (
        <Path
          {...p}
          d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"
        />
      ) : null}
      {name === 'zoom' ? (
        <>
          <Circle {...p} cx={11} cy={11} r={7} />
          <Path {...p} d="m20 20-3.5-3.5M8 11h6M11 8v6" />
        </>
      ) : null}
      {name === 'star' ? (
        <Path {...p} d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
      ) : null}
      {name === 'truck' ? (
        <>
          <Path {...p} d="M3 6h11v10H3zM14 9h4l3 3v4h-7" />
          <Circle {...p} cx={7} cy={18} r={2} />
          <Circle {...p} cx={17.5} cy={18} r={2} />
        </>
      ) : null}
      {name === 'cash' ? (
        <>
          <Rect {...p} x={2} y={6} width={20} height={12} rx={2} />
          <Circle {...p} cx={12} cy={12} r={2.5} />
          <Path {...p} d="M6 9v.01M18 15v.01" />
        </>
      ) : null}
      {name === 'ret' ? (
        <>
          <Path {...p} d="M4 9h11a5 5 0 0 1 0 10H9" />
          <Path {...p} d="m8 5-4 4 4 4" />
        </>
      ) : null}
      {name === 'verified' ? (
        <>
          <Path
            {...p}
            d="m12 2 2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"
          />
          <Path {...p} fill="none" d="m8.5 12 2.5 2.5 4.5-5" />
        </>
      ) : null}
    </Svg>
  );
}
