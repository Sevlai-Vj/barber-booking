import type { ReactNode } from "react";
import { barbers } from "@/lib/shop";
import { Barber } from "./Bust";

const stripes = Array.from({ length: 21 }, (_, index) => 675 + index * 50);
const slats = Array.from({ length: 20 }, (_, index) => index * 16);
const houseWindows = [
  [110, 250], [210, 250], [110, 420], [330, 330], [430, 330], [430, 500],
  [1880, 300], [1980, 300], [1980, 470], [2150, 230], [2250, 230], [2150, 400],
];

function Glass({ x, y, width, height, shutter, children }: {
  x: number;
  y: number;
  width: number;
  height: number;
  shutter: number;
  children: ReactNode;
}) {
  return (
    <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <rect className="lamplight" width={width} height={height} />
      {children}
      <rect className="dusk" width={width} height={height} />
      <g className="shutter">
        <rect className="shutter-skin" width={width} height={shutter} />
        {slats
          .filter((slat) => slat < shutter - 8)
          .map((slat) => (
            <path key={slat} className="shutter-slat" d={`M0 ${slat + 12} H${width}`} />
          ))}
        <rect className="ink" y={shutter - 8} width={width} height="8" />
      </g>
    </svg>
  );
}

function Pole({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 292)`}>
      <svg y="12" width="24" height="100" viewBox="0 0 24 100">
        <rect className="white" width="24" height="100" />
        <g className="pole-stripes">
          {[0, 1, 2, 3, 4, 5].map((turn) => (
            <g key={turn} transform={`translate(0 ${turn * 40 - 60})`}>
              <path className="ginger" d="M0 24 L24 4 V16 L0 36 Z" />
              <path className="blue" d="M0 44 L24 24 V36 L0 56 Z" />
            </g>
          ))}
        </g>
      </svg>
      <rect className="lemon" x="-4" width="32" height="14" rx="5" />
      <rect className="lemon" x="-4" y="110" width="32" height="14" rx="5" />
    </g>
  );
}

function Lamp({ x }: { x: number }) {
  return (
    <>
      <path className="ink-line" d={`M${x} 0 V70`} />
      <path className="ginger" d={`M${x - 44} 104 C${x - 40} 56 ${x + 40} 56 ${x + 44} 104 Z`} />
      <circle className="white" cx={x} cy="106" r="11" />
    </>
  );
}

export function ShopFront() {
  return (
    <svg className="shop-front" viewBox="0 0 2400 900" aria-hidden="true">
      <circle className="moon" cx="520" cy="130" r="46" />
      <path className="house" d="M0 220 L190 110 L380 220 V830 H0 Z M2020 200 L2210 90 L2400 200 V830 H2020 Z" />
      <path className="house near" d="M280 270 H660 V830 H280 Z M1740 240 H2090 V830 H1740 Z" />
      {houseWindows.map(([x, y], index) => (
        <rect
          key={`${x} ${y}`}
          className={index % 3 === 0 ? "house-window lit" : "house-window"}
          x={x}
          y={y}
          width="54"
          height="84"
          rx="6"
        />
      ))}

      <circle className="halo" cx="566" cy="304" r="150" />
      <circle className="halo" cx="566" cy="304" r="90" />
      <rect className="wall" x="630" y="54" width="1140" height="780" />
      <rect className="ink" x="610" y="34" width="1180" height="26" rx="8" />
      <rect className="ink" x="670" y="190" width="1060" height="644" />

      <Glass x={700} y={270} width={270} height={400} shutter={168}>
        <Lamp x={135} />
        <path className="wood" d="M0 330 H270 V400 H0 Z" />
        <path className="cream" d="M150 164 H252 V262 C252 290 150 290 150 262 Z" />
        <path className="blue" d="M160 164 H242 V260 C242 280 160 280 160 260 Z" />
        <path className="ink-line pale" d="M180 246 L212 206" />
        <path className="ginger" d="M62 186 C62 174 112 174 114 186 L118 208 H60 Z" />
        <path
          className="ginger"
          d="M50 216 C50 206 126 206 128 216 L138 316 H186 C202 316 202 344 186 344 H70
            C58 344 54 336 53 326 Z"
        />
        <path className="ink-line pale" d="M92 270 H168 V312" />
        <path
          className="ink"
          d="M106 344 H132 V374 H164 C174 374 176 390 164 390 H74 C62 390 64 374 74 374 H106 Z
            M182 340 L214 372 H236 V382 H208 L172 348 Z"
        />
      </Glass>
      <Glass x={1430} y={270} width={270} height={400} shutter={168}>
        <Lamp x={135} />
        <path className="wood" d="M16 262 H254 V274 H16 Z M16 384 H254 V400 H16 Z" />
        <path className="ginger" d="M44 200 H76 V262 H44 Z M54 180 H66 V200 H54 Z M150 330 H186 V384 H150 Z" />
        <path className="blue" d="M92 214 H128 V262 H92 Z M102 196 H118 V214 H102 Z M204 310 H232 V384 H204 Z" />
        <path className="white" d="M146 222 H172 V262 H146 Z M40 340 H130 V384 H40 Z" />
        <path
          className="ink-line"
          d="M196 262 V212 M196 214 C184 200 184 190 196 180 C208 190 208 200 196 214
            M40 362 H130"
        />
      </Glass>
      <path className="panel" d="M700 694 H970 V810 H700 Z M1430 694 H1700 V810 H1430 Z" />
      <text x="835" y="772" textAnchor="middle">
        Cuts
      </text>
      <text x="1565" y="772" textAnchor="middle">
        Beards
      </text>

      <Glass x={1046} y={270} width={308} height={160} shutter={52}>
        {barbers.map((barber, index) => (
          <svg key={barber.id} x={index * 98 + 3} y="4" width="106" height="172" viewBox="36 0 528 860">
            <Barber cut={barber.cut} beard={barber.beard} person={barber.id} />
          </svg>
        ))}
      </Glass>
      <Pole x={1010} />
      <Pole x={1366} />

      <path className="awning-shadow" d="M670 190 H1730 V288 H670 Z" />
      {stripes.map((x, index) => (
        <path
          key={x}
          className={index % 2 ? "cream" : "ginger"}
          d={`M${x} 190 H${x + 50} V252 A25 25 0 0 1 ${x} 252 Z`}
        />
      ))}

      <g className="shop-sign">
        <path
          className="skin"
          d="M1040 136 C1012 90 966 102 968 144 C970 184 1010 200 1040 172 Z
            M1360 136 C1388 90 1434 102 1432 144 C1430 184 1390 200 1360 172 Z"
        />
        <path className="crease" d="M1014 136 C1004 118 984 124 986 146 M1386 136 C1396 118 1416 124 1414 146" />
        <rect className="ink" x="1018" y="106" width="364" height="78" rx="20" />
        <text x="1200" y="161" textAnchor="middle">
          Mind the Ears
        </text>
      </g>

      <rect className="pavement" y="830" width="2400" height="70" />
      <path className="glow" d="M700 834 H1700 L1860 900 H540 Z" />

      <path className="ink" d="M560 330 H572 V818 H590 V836 H542 V818 H560 Z" />
      <path className="street-lamp" d="M536 330 L546 276 H586 L596 330 Z" />
      <path className="ink" d="M538 276 L566 250 L594 276 Z" />
      <path
        className="ink"
        d="M1800 834 C1786 800 1796 762 1822 748 C1812 730 1812 706 1818 690 L1834 704 H1856 L1872 690
          C1878 710 1878 730 1866 746 C1886 764 1892 800 1884 822 C1904 820 1914 806 1908 788 C1926 806 1916 838 1884 838 Z"
      />
      <circle className="lemon" cx="1836" cy="722" r="4" />
      <circle className="lemon" cx="1856" cy="722" r="4" />
    </svg>
  );
}
