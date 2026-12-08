/**
 * The room interiors, drawn on a 160x96 pixel grid.
 *
 * Everything is rects so the art stays strictly pixel-art and the scene scales
 * cleanly with `shapeRendering="crispEdges"`. The character is an HTML overlay
 * on top, which keeps it tabbable and clickable without nesting interactive
 * elements inside an SVG.
 */

import type { BuildingKind } from './types';
import {
  APARTMENT_WALL_VARIANTS,
  OFFICE_WALL_VARIANTS,
  ROOM_COLORS,
} from './palette';

interface RoomSceneProps {
  kind: BuildingKind;
  variant: number;
}

function Planks() {
  return (
    <>
      {[70, 78, 86, 94].map((y) => (
        <rect
          key={`plank-${y}`}
          x={0}
          y={y}
          width={160}
          height={1}
          fill={ROOM_COLORS.floorShade}
          opacity={0.65}
        />
      ))}
      {[18, 54, 90, 126].map((x, index) => (
        <rect
          key={`seam-${x}`}
          x={x}
          y={64}
          width={1}
          height={index % 2 === 0 ? 12 : 20}
          fill={ROOM_COLORS.floorShade}
          opacity={0.5}
        />
      ))}
    </>
  );
}

function ApartmentScene({ variant }: { variant: number }) {
  const wall = APARTMENT_WALL_VARIANTS[variant % APARTMENT_WALL_VARIANTS.length];
  const rug = variant % 2 === 0 ? ROOM_COLORS.rug : ROOM_COLORS.rugAlt;
  return (
    <>
      <rect x={0} y={0} width={160} height={96} fill={wall} />
      {[24, 56, 88, 120, 152].map((x) => (
        <rect key={`wall-${x}`} x={x} y={0} width={1} height={64} fill={ROOM_COLORS.wallShade} opacity={0.55} />
      ))}
      <rect x={0} y={64} width={160} height={32} fill={ROOM_COLORS.floor} />
      <Planks />
      <rect x={0} y={61} width={160} height={3} fill={ROOM_COLORS.slabLight} />

      {/* Window and curtains */}
      <rect x={14} y={10} width={48} height={32} fill={ROOM_COLORS.window} />
      <rect x={17} y={13} width={42} height={26} fill={ROOM_COLORS.windowSky} />
      <rect x={17} y={30} width={7} height={9} fill={ROOM_COLORS.windowCity} />
      <rect x={26} y={26} width={6} height={13} fill={ROOM_COLORS.windowCity} />
      <rect x={34} y={33} width={9} height={6} fill={ROOM_COLORS.windowCity} />
      <rect x={45} y={28} width={5} height={11} fill={ROOM_COLORS.windowCity} />
      <rect x={51} y={34} width={6} height={5} fill={ROOM_COLORS.windowCity} />
      <rect x={48} y={16} width={4} height={4} fill={ROOM_COLORS.white} opacity={0.85} />
      <rect x={37} y={13} width={2} height={26} fill={ROOM_COLORS.window} />
      <rect x={17} y={25} width={42} height={2} fill={ROOM_COLORS.window} />
      <rect x={10} y={8} width={5} height={38} fill={ROOM_COLORS.fabric} />
      <rect x={61} y={8} width={5} height={38} fill={ROOM_COLORS.fabric} />
      <rect x={10} y={8} width={5} height={3} fill={ROOM_COLORS.fabricDark} />
      <rect x={61} y={8} width={5} height={3} fill={ROOM_COLORS.fabricDark} />

      {/* Wall art */}
      <rect x={122} y={11} width={22} height={17} fill={ROOM_COLORS.woodDark} />
      <rect x={125} y={14} width={16} height={11} fill={ROOM_COLORS.screenGlow} opacity={0.55} />
      <rect x={128} y={21} width={10} height={1} fill={ROOM_COLORS.wall} opacity={0.5} />

      {/* Rug */}
      <rect x={34} y={74} width={58} height={14} fill={rug} />
      <rect x={38} y={77} width={50} height={2} fill={ROOM_COLORS.white} opacity={0.25} />
      <rect x={38} y={83} width={50} height={2} fill={ROOM_COLORS.ink} opacity={0.25} />

      {/* Bed */}
      <rect x={4} y={58} width={58} height={4} fill={ROOM_COLORS.woodDark} />
      <rect x={4} y={62} width={58} height={26} fill={ROOM_COLORS.wood} />
      <rect x={8} y={62} width={50} height={20} fill={ROOM_COLORS.fabric} />
      <rect x={12} y={64} width={16} height={10} fill={ROOM_COLORS.white} />
      <rect x={30} y={68} width={26} height={14} fill={rug} />
      <rect x={8} y={84} width={3} height={6} fill={ROOM_COLORS.woodDark} />
      <rect x={55} y={84} width={3} height={6} fill={ROOM_COLORS.woodDark} />

      {/* Desk */}
      <rect x={94} y={54} width={58} height={5} fill={ROOM_COLORS.wood} />
      <rect x={96} y={59} width={4} height={24} fill={ROOM_COLORS.woodDark} />
      <rect x={146} y={59} width={4} height={24} fill={ROOM_COLORS.woodDark} />
      <rect x={96} y={59} width={54} height={2} fill={ROOM_COLORS.woodDark} opacity={0.3} />

      {/* Monitor */}
      <rect x={104} y={34} width={34} height={20} fill={ROOM_COLORS.slab} />
      <rect x={107} y={37} width={28} height={14} fill={ROOM_COLORS.screen} />
      <rect x={110} y={39} width={10} height={2} fill={ROOM_COLORS.screenGlow} />
      <rect x={110} y={43} width={16} height={1} fill={ROOM_COLORS.screenGlow} opacity={0.7} />
      <rect x={110} y={46} width={7} height={1} fill={ROOM_COLORS.screenGlow} opacity={0.45} />
      <rect x={118} y={54} width={6} height={2} fill={ROOM_COLORS.metal} />
      <rect x={112} y={56} width={20} height={3} fill={ROOM_COLORS.white} />
      <rect x={112} y={56} width={20} height={1} fill={ROOM_COLORS.metal} />

      {/* Desk items */}
      <rect x={140} y={51} width={3} height={3} fill={ROOM_COLORS.rug} />
      <rect x={96} y={44} width={2} height={10} fill={ROOM_COLORS.metal} />
      <rect x={92} y={42} width={10} height={3} fill={ROOM_COLORS.fabricDark} />
      <rect x={94} y={45} width={6} height={1} fill={ROOM_COLORS.screenGlow} opacity={0.5} />

      {/* Chair */}
      <rect x={116} y={72} width={14} height={4} fill={ROOM_COLORS.metal} />
      <rect x={118} y={76} width={10} height={10} fill={ROOM_COLORS.slab} />
      <rect x={120} y={86} width={2} height={6} fill={ROOM_COLORS.metal} />
      <rect x={126} y={86} width={2} height={6} fill={ROOM_COLORS.metal} />

      {/* Plant */}
      <rect x={146} y={80} width={8} height={8} fill={ROOM_COLORS.woodDark} />
      <rect x={148} y={72} width={2} height={8} fill={ROOM_COLORS.plantDark} />
      <rect x={144} y={74} width={4} height={3} fill={ROOM_COLORS.plant} />
      <rect x={150} y={70} width={4} height={4} fill={ROOM_COLORS.plant} />
      <rect x={146} y={68} width={2} height={2} fill={ROOM_COLORS.plantDark} />
    </>
  );
}

function OfficeScene({ variant }: { variant: number }) {
  const wall = OFFICE_WALL_VARIANTS[variant % OFFICE_WALL_VARIANTS.length];
  return (
    <>
      <rect x={0} y={0} width={160} height={96} fill={wall} />
      <rect x={0} y={62} width={160} height={34} fill={ROOM_COLORS.carpet} />
      {[70, 78, 86, 94].map((y) => (
        <rect key={`carpet-${y}`} x={0} y={y} width={160} height={1} fill={ROOM_COLORS.slab} opacity={0.1} />
      ))}
      {[20, 52, 84, 116, 148].map((x) => (
        <rect key={`carpet-x-${x}`} x={x} y={62} width={1} height={34} fill={ROOM_COLORS.slab} opacity={0.08} />
      ))}
      <rect x={0} y={59} width={160} height={3} fill={ROOM_COLORS.slabLight} />
      <rect x={0} y={0} width={160} height={3} fill={ROOM_COLORS.slabLight} opacity={0.6} />

      {/* Ceiling light */}
      <rect x={68} y={3} width={24} height={3} fill={ROOM_COLORS.white} opacity={0.75} />
      <rect x={74} y={6} width={12} height={1} fill={ROOM_COLORS.screenGlow} opacity={0.4} />

      {/* Window with a skyline */}
      <rect x={108} y={9} width={44} height={30} fill={ROOM_COLORS.window} />
      <rect x={111} y={12} width={38} height={24} fill={ROOM_COLORS.windowSky} />
      <rect x={111} y={27} width={7} height={9} fill={ROOM_COLORS.windowCity} />
      <rect x={120} y={23} width={8} height={13} fill={ROOM_COLORS.windowCity} />
      <rect x={130} y={29} width={6} height={7} fill={ROOM_COLORS.windowCity} />
      <rect x={138} y={25} width={8} height={11} fill={ROOM_COLORS.windowCity} />
      <rect x={129} y={12} width={2} height={24} fill={ROOM_COLORS.window} />
      <rect x={111} y={23} width={38} height={2} fill={ROOM_COLORS.window} />

      {/* Whiteboard */}
      <rect x={10} y={10} width={52} height={30} fill={ROOM_COLORS.white} />
      <rect x={10} y={10} width={52} height={2} fill={ROOM_COLORS.metal} />
      <rect x={15} y={16} width={20} height={2} fill={ROOM_COLORS.rug} />
      <rect x={15} y={21} width={30} height={2} fill={ROOM_COLORS.ink} opacity={0.55} />
      <rect x={15} y={26} width={24} height={2} fill={ROOM_COLORS.screen} />
      <rect x={15} y={31} width={34} height={2} fill={ROOM_COLORS.ink} opacity={0.35} />
      <rect x={44} y={16} width={10} height={10} fill={ROOM_COLORS.plant} opacity={0.45} />

      {/* Desk */}
      <rect x={30} y={53} width={100} height={5} fill={ROOM_COLORS.wood} />
      <rect x={32} y={58} width={4} height={25} fill={ROOM_COLORS.woodDark} />
      <rect x={124} y={58} width={4} height={25} fill={ROOM_COLORS.woodDark} />
      <rect x={32} y={58} width={96} height={2} fill={ROOM_COLORS.woodDark} opacity={0.3} />

      {/* Dual monitors */}
      <rect x={48} y={32} width={26} height={18} fill={ROOM_COLORS.slab} />
      <rect x={51} y={35} width={20} height={12} fill={ROOM_COLORS.screen} />
      <rect x={54} y={37} width={9} height={2} fill={ROOM_COLORS.screenGlow} />
      <rect x={54} y={41} width={14} height={1} fill={ROOM_COLORS.screenGlow} opacity={0.6} />
      <rect x={86} y={32} width={26} height={18} fill={ROOM_COLORS.slab} />
      <rect x={89} y={35} width={20} height={12} fill={ROOM_COLORS.screen} />
      <rect x={92} y={38} width={6} height={2} fill={ROOM_COLORS.screenGlow} />
      <rect x={92} y={42} width={13} height={1} fill={ROOM_COLORS.screenGlow} opacity={0.6} />
      <rect x={60} y={50} width={4} height={3} fill={ROOM_COLORS.metal} />
      <rect x={99} y={50} width={4} height={3} fill={ROOM_COLORS.metal} />

      {/* Keyboard, mouse, mug, notes */}
      <rect x={58} y={54} width={24} height={3} fill={ROOM_COLORS.white} />
      <rect x={58} y={54} width={24} height={1} fill={ROOM_COLORS.metal} />
      <rect x={86} y={54} width={4} height={2} fill={ROOM_COLORS.metal} />
      <rect x={116} y={50} width={3} height={3} fill={ROOM_COLORS.rug} />
      <rect x={36} y={46} width={7} height={7} fill={ROOM_COLORS.accent} opacity={0.85} />
      <rect x={37} y={47} width={5} height={1} fill={ROOM_COLORS.ink} opacity={0.5} />

      {/* Chair */}
      <rect x={76} y={70} width={20} height={4} fill={ROOM_COLORS.metal} />
      <rect x={78} y={74} width={16} height={12} fill={ROOM_COLORS.slab} />
      <rect x={82} y={86} width={3} height={6} fill={ROOM_COLORS.metal} />
      <rect x={88} y={86} width={3} height={6} fill={ROOM_COLORS.metal} />

      {/* Plant and bin */}
      <rect x={140} y={78} width={8} height={10} fill={ROOM_COLORS.woodDark} />
      <rect x={142} y={70} width={2} height={8} fill={ROOM_COLORS.plantDark} />
      <rect x={138} y={72} width={4} height={3} fill={ROOM_COLORS.plant} />
      <rect x={144} y={68} width={4} height={4} fill={ROOM_COLORS.plant} />
      <rect x={16} y={80} width={8} height={10} fill={ROOM_COLORS.slab} />
      <rect x={17} y={80} width={6} height={2} fill={ROOM_COLORS.metal} />
    </>
  );
}

export default function RoomScene({ kind, variant }: RoomSceneProps) {
  return (
    <svg
      viewBox="0 0 160 96"
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className="agent-room-scene"
    >
      {kind === 'apartment' ? <ApartmentScene variant={variant} /> : <OfficeScene variant={variant} />}
    </svg>
  );
}