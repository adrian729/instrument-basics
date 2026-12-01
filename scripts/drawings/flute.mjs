// Yamaha YFL-482H, measured on the maker's front photo. The rear detail faces the
// player with the crown up. Yamaha's labelled rear view identifies the overlapping
// Briccialdi and B touches. The front shows only the lower edge of the thumb plate.
import { line, oval, rect, ring, shape, tube } from "./lib.mjs";

const wash = (d, opacity) => ["shade", d, opacity];
const solid = (d) => ["fill", d];

// Upright coordinates from the Yamaha parts guide, rotated crown up. The round
// B-flat touch overhangs its cup. The longer B lever sweeps down to its own hinge.
const thumb = {
  center: [32, 54],
  ry: 49,
  parts: [
    rect(7, -16, 43, 125),
    wash("M7 -16H16V125H7Z", 0.18),
    tube("M51 -16V125", 4),
    tube("M35 -12V24", 4),
    oval(32, 37, 15, 15),
    oval(35, 65, 12, 16),
    tube("M35 88H52", 3),
    oval(51, 38, 3.8, 3.2),
    oval(51, 56, 3.8, 3.2),
    tube("M41 38H51", 3.3),
    tube("M40 56H51", 3.3),
  ],
  touches: [
    {
      key: "thumb-bb",
      text: "B♭",
      at: [31, 35],
      bevel: "M21 33Q24 24 31 24Q26 26 25 32Q24 39 30 42Q37 44 43 37Q41 45 37 47L34 44Q23 47 21 38Z",
      d: "M20 35C20 27 25 22 32 22C40 22 45 29 44 37C44 42 41 47 37 49L34 45C29 46 25 46 22 43Q19 40 20 35Z",
    },
    {
      key: "thumb-b",
      text: "B",
      at: [30, 58],
      bevel: "M22 51Q24 45 29 46Q23 53 24 60Q26 67 31 72Q36 77 36 86L40 88H33L32 80Q31 75 26 69Q20 62 22 51Z",
      d: "M24 46C27 44 35 44 39 45L40 53L40 80Q40 85 43 86L42 89H32V82C32 75 29 72 26 69C20 63 18 54 21 49Q22 47 24 46Z",
    },
  ],
};
const rear = (at) => ({ from: [1345, 173], r: 34, at, zoom: 4.1, detail: thumb });
const mark = (key, text, at, to, minor = false) => ({ key, text, at, to, ...(minor ? { minor } : {}) });
const note = (at, ...text) => ({ at, text });
const fingers = [
  ["left1", 1, 1345, 99],
  ["left2", 2, 1506, 103],
  ["left3", 3, 1593, 103],
  ["right1", 1, 1883, 102],
  ["right2", 2, 1993, 102],
  ["right3", 3, 2105, 102],
];
const fingerMarks = (positions) => fingers.map(([key, n, x, y], i) => ({ key, n, at: [x, y], to: positions[i] }));
const trills = (points) => [
  mark("side", "side B♭", [1820, 134], points[0], true),
  mark("tr-d", "D trill", [1937, 119], points[1], true),
  mark("tr-d-sharp", "D♯ trill", [2049, 119], points[2], true),
];
const foot = (at, points) => ({
  from: [2226, 152],
  r: 72,
  at,
  zoom: 2.2,
  marks: [
    mark("e-flat", "E♭", [2178, 175], points[0]),
    mark("low-b", "low B", [2231, 128], points[1], true),
    mark("low-c", "low C", [2231, 149], points[2]),
    mark("gizmo", "gizmo", [2281, 157], points[3], true),
    mark("low-c-sharp", "low C♯", [2235, 178], points[4]),
  ],
});

// The open rings and the left index plate flare continuously into their arms. The
// three right-hand arms are offset a little from their ring centres in this view.
function cup(x, y, radius, kind, axis = x, tip = 182) {
  const pointed = kind === "pointed";
  const edge = radius * 0.62,
    join = y + radius * 0.785;
  const neck = y + radius + 16;
  const shoulder = tip - 6;
  const forging = shape(
    `M${x - edge} ${join}A${radius} ${radius} 0 1 1 ${x + edge} ${join}C${x + 10} ${join + 9} ${axis + 5.4} ${neck - 8} ${axis + 5.4} ${neck}L${axis + 5} ${shoulder}Q${axis + 3} ${tip - 1} ${axis} ${tip}Q${axis - 3} ${tip - 1} ${axis - 5.3} ${shoulder}L${axis - 5.4} ${neck}C${axis - 5.5} ${neck - 9} ${x - 12} ${join + 9} ${x - edge} ${join}Z`,
    0.79,
  );
  const surface = [
    forging,
    wash(
      `M${x - radius + 1} ${y}Q${x - radius + 3} ${join + 3} ${x - edge} ${join + 1}Q${axis - 4} ${neck - 7} ${axis - 4.4} ${neck + 3}L${axis - 4.2} ${shoulder}L${axis} ${tip - 1}L${axis + 1} ${tip - 4}Q${axis - 3} ${shoulder} ${axis - 2.7} ${neck}Q${axis - 4} ${neck - 12} ${x - edge + 3} ${join - 3}Q${x - radius + 4} ${join - 12} ${x - radius + 1} ${y}Z`,
      0.27,
    ),
    ring(x, y - 1, radius - 6, radius - 6, 0, 0.45),
    wash(
      `M${x - radius + 4} ${y + 2}Q${x - radius + 1} ${y + radius - 1} ${x} ${y + radius - 1}Q${x + radius - 5} ${y + radius - 1} ${x + radius - 2} ${y + 1}Q${x + radius - 9} ${y + radius - 8} ${x} ${y + radius - 6}Q${x - radius + 8} ${y + radius - 9} ${x - radius + 4} ${y + 2}Z`,
      0.2,
    ),
  ];
  if (kind === "ring")
    return [
      ...surface,
      ring(x, y, 17, 17, 0, 0.5),
      solid(oval(x, y + 1, 13.7, 14)[1]),
      wash(
        `M${x - 17} ${y}Q${x - 16} ${y - 21} ${x} ${y - 21}Q${x + 18} ${y - 19} ${x + 19} ${y - 4}Q${x + 12} ${y - 16} ${x} ${y - 16}Q${x - 12} ${y - 15} ${x - 17} ${y}Z`,
        0.35,
      ),
    ];
  if (pointed)
    return [
      ...surface,
      ring(x, y + 1, 7.5, 5.5, 0, 0.46),
      wash(
        `M${x - 20} ${y - 8}Q${x - 18} ${y - 24} ${x - 1} ${y - 24}Q${x + 16} ${y - 23} ${x + 21} ${y - 9}Q${x + 11} ${y - 19} ${x - 1} ${y - 18}Q${x - 13} ${y - 18} ${x - 20} ${y - 8}Z`,
        0.42,
      ),
      // Open at the base, where the pointed overlay flows into the sleeve.
      ["open", `M${axis - 4.7} ${neck}Q${axis - 3} ${y + 25} ${x} ${y - 2}Q${x + 2.5} ${y + 6} ${axis + 4.7} ${neck}`],
    ];
  return [
    ...surface,
    wash(
      `M${x - 9} ${y - 10}Q${x} ${y - 19} ${x + 9} ${y - 10}Q${x + 4} ${y - 5} ${x - 3} ${y - 5}Q${x - 8} ${y - 6} ${x - 9} ${y - 10}Z`,
      0.32,
    ),
  ];
}

// The tubes and their end posts share an axis. A fine contour leaves room for
// the silver core and the narrow air gap between the two hinge tubes.
function hingeTube(x1, y1, x2, y2, diameter) {
  const r = diameter / 2;
  return [
    shape(`M${x1} ${y1 - r}L${x2} ${y2 - r}V${y2 + r}L${x1} ${y1 + r}Z`, 0.48),
    wash(`M${x1} ${y1 + 0.5}L${x2} ${y2 + 0.5}V${y2 + r - 0.6}L${x1} ${y1 + r - 0.6}Z`, 0.25),
  ];
}
function postStem(x, y, top) {
  return shape(
    `M${x - 6.4} ${top}Q${x} ${top - 3} ${x + 6.6} ${top}Q${x + 3} ${top + 6} ${x + 3.4} ${y - 4}H${x - 3.8}Q${x - 3.6} ${top + 6} ${x - 6.4} ${top}Z`,
    0.58,
  );
}
function bearing(x, y, r) {
  return [
    shape(oval(x, y, r, r + 0.7)[1], 0.58),
    wash(
      `M${x - r + 0.3} ${y - 0.5}Q${x - 1} ${y + 1} ${x + r - 0.3} ${y - 0.6}Q${x + r - 0.5} ${y + r} ${x} ${y + r + 0.3}Q${x - r + 0.6} ${y + r} ${x - r + 0.3} ${y - 0.5}Z`,
      0.31,
    ),
  ];
}
function trillCup(x, y) {
  return [
    shape(
      `M${x - 23} ${y}Q${x} ${y - 8} ${x + 23} ${y}V${y + 7}Q${x + 21} ${y + 13} ${x} ${y + 14}Q${x - 21} ${y + 14} ${x - 23} ${y + 7}Z`,
    ),
    oval(x, y, 23, 4.7),
    wash(`M${x - 22} ${y + 2}Q${x} ${y + 9} ${x + 22} ${y + 2}V${y + 7}Q${x} ${y + 16} ${x - 22} ${y + 8}Z`, 0.36),
  ];
}
function trillTouch(x) {
  return [
    shape(`M${x - 5} 141L${x + 1} 141L${x - 2} 152L${x - 3} 182H${x - 9}L${x - 8} 154Z`, 0.58),
    shape(
      `M${x - 7} 103Q${x} 94 ${x + 8} 101Q${x + 13} 106 ${x + 9} 122Q${x + 6} 139 ${x - 4} 149Q${x - 10} 144 ${x - 10} 131Q${x - 13} 113 ${x - 7} 103Z`,
    ),
    wash(`M${x - 9} 111Q${x} 116 ${x + 10} 110Q${x + 4} 136 ${x - 4} 145Q${x + 1} 131 ${x + 4} 117Q${x - 4} 119 ${x - 9} 115Z`, 0.25),
    shape(`M${x - 10} 179Q${x - 6} 175.5 ${x - 2.5} 179L${x - 2.7} 189Q${x - 3} 194 ${x - 8} 196L${x - 12} 193L${x - 12} 183Z`, 0.58),
    wash(`M${x - 4} 179Q${x - 2.5} 186 ${x - 4} 190L${x - 8} 195L${x - 10} 193Q${x - 6} 189 ${x - 6} 183Z`, 0.28),
  ];
}
function footCup(x, y) {
  return [
    shape(
      `M${x - 29} ${y - 13}Q${x - 26} ${y - 37} ${x - 14} ${y - 48}Q${x + 3} ${y - 58} ${x + 20} ${y - 42}Q${x + 32} ${y - 30} ${x + 33} ${y - 18}Z`,
    ),
    wash(`M${x - 28} ${y - 15}Q${x - 17} ${y - 56} ${x - 7} ${y - 46}Q${x - 23} ${y - 32} ${x - 22} ${y - 11}Z`, 0.36),
    oval(x, y, 39, 30),
    ring(x, y + 2, 29, 21, 0, 0.51),
    wash(
      `M${x - 38} ${y}Q${x - 35} ${y + 28} ${x - 3} ${y + 29}Q${x + 32} ${y + 30} ${x + 38} ${y + 3}Q${x + 24} ${y + 24} ${x - 3} ${y + 23}Q${x - 28} ${y + 22} ${x - 38} ${y}Z`,
      0.16,
    ),
    shape(`M${x + 4} 94L${x + 10} 90L${x + 15} 95L${x + 12} 125L${x + 8} 129L${x} ${y + 3}L${x + 3} 128L${x + 2} 123Z`),
  ];
}
const roller = (y, socket) => [
  shape(
    `M2213 ${y - 7}Q2234 ${y - 10} 2247 ${y - 7}L2257 ${y - 4}H${socket}V${y + 4}H2257Q2249 ${y + 10} 2214 ${y + 7}Q2204 ${y + 6} 2204 ${y}Q2204 ${y - 6} 2213 ${y - 7}Z`,
  ),
  wash(`M2205 ${y + 1}Q2231 ${y + 6} 2256 ${y + 1}L2255 ${y + 5}Q2235 ${y + 10} 2212 ${y + 6}Z`, 0.24),
  line(`M2258 ${y - 5}V${y + 5}`, 0.47),
];
export default {
  head: [
    "Yamaha YFL-482H concert flute. After Yamaha Corporation's front photograph (Wikimedia Commons, CC BY-SA 4.0).",
    "Drawing shared under CC BY-SA 4.0. Built from scripts/drawings/flute.mjs.",
  ],
  width: 2790,
  height: 210,
  scale: 0.36,
  box: [-30, -125, 2830, 744],
  marks: [
    ...fingerMarks([
      [1340, -30],
      [1452, -30],
      [1534, -30],
      [1880, -30],
      [1990, -30],
      [2100, -30],
    ]),
    mark("g-sharp", "G♯", [1592, 22], [1662, -30]),
  ],
  notes: [
    { ...note([1440, -88], "LEFT HAND"), hand: true },
    { ...note([1990, -88], "RIGHT HAND"), hand: true },
    note([1662, -66], "left pinky"),
    { ...note([302, 28], "embouchure hole"), to: [302, 103] },
    note([560, 40], "head joint"),
    note([1060, 40], "body"),
    note([2470, 32], "B foot joint"),
    note([1250, 682], "Left thumb · back view"),
    note([1250, 715], "head joint above"),
    note([1970, 705], "trill keys"),
    note([2420, 604], "right pinky"),
  ],
  extra: {
    wide: true,
    insets: [
      rear([1250, 436]),
      {
        from: [1935, 140],
        r: 140,
        at: [1900, 425],
        zoom: 1.5,
        marks: trills([
          [1590, 410],
          [1860, 665],
          [2080, 665],
        ]),
      },
      foot(
        [2420, 435],
        [
          [2190, 520],
          [2690, 330],
          [2690, 395],
          [2690, 455],
          [2690, 520],
        ],
      ),
    ],
    portrait: {
      box: [-500, -20, 460, 2830],
      marks: [
        ...fingerMarks([
          [270, 1340],
          [270, 1450],
          [270, 1515],
          [270, 1880],
          [270, 1990],
          [270, 2100],
        ]),
        mark("g-sharp", "G♯", [1592, 22], [300, 1625]),
        ...trills([
          [-150, 1815],
          [-150, 1931],
          [-150, 2045],
        ]),
      ],
      notes: [
        { ...note([375, 1395], "LEFT", "HAND"), hand: true },
        { ...note([375, 1935], "RIGHT", "HAND"), hand: true },
        note([300, 1665], "left pinky"),
        { ...note([240, 302], "embouchure", "hole"), anchor: "start", to: [302, 103] },
        { ...note([170, 560], "head joint"), anchor: "start" },
        { ...note([170, 1100], "body"), anchor: "start" },
        { ...note([175, 2480], "B foot joint"), anchor: "start" },
        note([-235, 1060], "Left thumb · back view"),
        note([-330, 1988], "trill keys"),
        note([-280, 2680], "right pinky"),
      ],
      insets: [
        rear([-235, 1310]),
        foot(
          [-280, 2330],
          [
            [-380, 2130],
            [-150, 2600],
            [-260, 2530],
            [-380, 2610],
            [-425, 2530],
          ],
        ),
      ],
    },
  },
  groups: [
    [
      "Rear edge of the B thumb plate, visible below the lower hinge.",
      [shape("M1305 181Q1341 200 1385 183Q1372 195 1346 195Q1321 196 1305 186Z")],
    ],
    [
      "Crown, tube and the bands of the barrel and foot socket.",
      [
        shape("M28 85L748 81V156L28 155Z"),
        shape("M31 81C19 81 10 92 10 119C10 142 17 155 30 157H36V81Z"),
        wash("M12 119Q13 144 25 153L29 155V82L23 85Q16 101 16 117Z", 0.27),
        line("M27 83Q23 120 27 155M32 82V156", 0.55),
        shape("M920 81L2138 79V157L920 158Z"),
        shape("M2150 77L2762 81V157L2150 155Z"),
        shape("M748 78H919V161H748Z"),
        ...[749, 908, 2140, 2764].map((x) => [
          shape(
            `M${x - 8} 80Q${x - 5} 76 ${x - 2} 77Q${x + 3} 69 ${x + 8} 76L${x + 13} 79V156L${x + 8} 160Q${x + 3} 167 ${x - 2} 161Q${x - 8} 161 ${x - 8} 156Z`,
          ),
          line(`M${x} 78Q${x + 3} 117 ${x} 159M${x + 6} 76Q${x + 10} 118 ${x + 6} 161`, 0.48),
        ]),
        ...[
          [36, 741],
          [764, 899],
          [923, 2127],
          [2155, 2754],
        ].map(([l, r]) => [
          wash(`M${l} 86L${r} 82V92L${l} 94ZM${l} 122L${r} 119V133L${l} 136Z`, 0.13),
          wash(`M${l} 119L${r} 116V120L${l} 123ZM${l} 147Q${(l + r) / 2} 151 ${r} 145V155L${l} 154Z`, 0.34),
        ]),
      ],
    ],
    [
      "Lip plate, rolled edge and the bevel into the embouchure hole.",
      [
        shape("M259 70Q230 70 216 90C202 110 204 133 219 152Q233 169 257 170H344Q374 169 386 149C397 132 396 109 384 92Q370 71 345 70Z"),
        wash("M209 120Q210 151 235 163Q247 169 263 169H342Q374 168 386 147Q367 159 343 160H259Q225 158 209 120Z", 0.18),
        shape("M292 85Q304 83 314 86C327 89 330 102 326 113Q322 124 310 126H293Q276 125 276 109Q274 91 292 85Z"),
        solid("M291 89Q304 86 315 89Q325 92 325 104Q324 114 319 117Q300 111 279 119Q276 98 284 92Z"),
        wash("M281 118Q303 113 321 117Q317 124 307 124H292Q285 124 281 118Z", 0.35),
      ],
    ],
    [
      "Body rib, far trill cups, posts, and the links in the space behind the main hinge.",
      [
        shape("M996 151Q1010 143 1027 144H1109L1122 139L2125 136V149L1134 151L1121 156H996Z", 0.61),
        trillCup(1074, 158),
        trillCup(1133, 157),
        ...[
          [1038, 186, 146],
          [1170, 171, 141],
          [1363, 170, 141],
          [1518, 171, 143],
          [1752, 170, 143],
          [2077, 183, 143],
          [2127, 169, 139],
        ].map(([x, y, top]) => postStem(x, y, top)),
        // Back edges of the bridge and its adjusting feet. The springs pass across
        // these but disappear under the D and E ring arms on the near tube.
        shape("M1854 134Q1863 142 1873 142L1890 141L1893 151Q1887 157 1880 160H1869L1866 155Q1863 148 1854 146Z", 0.48),
        shape("M1955 135Q1964 137 1972 135L1987 131V147Q1982 150 1979 156L1975 157L1973 155L1969 160L1957 162Q1958 151 1955 147Z", 0.48),
        wash("M1957 137Q1965 141 1968 138L1965 157L1958 161Z", 0.32),
        shape("M1992 143Q2007 147 2022 142L2020 156L2016 160H1997Q1995 161 1993 158Z", 0.5),
        wash("M1996 152Q2007 149 2020 145Q2017 153 2005 155L1996 157Z", 0.22),
        ...[1997, 2016].map((x) => shape(oval(x, 160, 1.9, 2.1)[1], 0.3)),
        line(
          "M1043 168L1138 167M1046 175L1137 175M1177 163Q1229 156 1254 161M1366 163Q1409 155 1459 160M1470 160Q1513 162 1557 157M1603 159L1664 158",
          0.6,
        ),
      ],
    ],
    [
      "Lower hinge tube and trill levers. The upper tube hides the middles of both trill stems.",
      [
        hingeTube(1038, 186, 2077, 183.5, 11.7),
        ...[
          [1130, 185.8],
          [1604, 184.6],
          [1945, 183.8],
          [2068, 183.5],
        ].map(([x, y]) => line(`M${x} ${y - 5.2}Q${x + 1} ${y} ${x} ${y + 5.2}`, 0.38)),
        bearing(1038, 186, 8),
        bearing(2077, 183.5, 8.2),
        ...[1080, 1139].map((x) =>
          shape(`M${x - 2} 160L${x + 2} 160L${x + 2} 175L${x + 4} 181V188L${x} 194L${x - 4} 189V181L${x - 2} 175Z`, 0.63),
        ),
        trillTouch(1937),
        trillTouch(2049),
        // Both thin springs can be followed across the trill stems in the photo.
        // The finger arms and the screw-bearing bridge cover their ends.
        line("M1839 159Q1893 161 1931 159Q1950 159 1969 160M2027 160Q2064 158.3 2107 158.5", 0.39),
      ],
    ],
    [
      "Front hinge tube, bearing heads and the near sleeves of the bridge keys.",
      [
        hingeTube(1170, 171, 2127, 169, 11.6),
        ...[
          [1260, 170.8],
          [1543, 170.3],
          [1905, 169.5],
          [2082, 169],
        ].map(([x, y]) => line(`M${x} ${y - 5.3}Q${x + 1.6} ${y} ${x} ${y + 5.3}`, 0.4)),
        ...[
          [1170, 171],
          [1363, 170.6],
          [1752, 170],
          [2127, 169],
        ].map(([x, y]) => bearing(x, y, 7.5)),
        ...[1256, 1553, 1625, 1736, 1814, 1828].map((x) =>
          shape(`M${x - 4} 161Q${x} 158 ${x + 4} 161L${x + 4.7} 176L${x} 181L${x - 4.8} 177Z`, 0.63),
        ),
        // The small pointed lug next to right 2 and the taller screw-bearing
        // bridge next to right 3 each wrap the front tube, above the lower one.
        shape("M1964 164L1971 159L1974 155L1977 162V176L1972 182L1967 179L1965 177Z", 0.65),
        wash("M1975 162L1977 164V175L1972 181L1970 178Z", 0.28),
        ...[1461, 2027].map((x) => [
          shape(`M${x - 5} 138Q${x} 135.5 ${x + 5} 138L${x + 6} 174Q${x + 5.5} 178 ${x} 182L${x - 5} 178Z`, 0.65),
          shape(oval(x, 142, 3, 3.8)[1], 0.43),
          line(`M${x - 1.6} 144L${x + 1.6} 140`, 0.53),
          wash(`M${x + 3} 147L${x + 5} 146L${x + 5} 175L${x} 180L${x - 2} 178L${x + 1} 175Z`, 0.3),
        ]),
      ],
    ],
    [
      "Finger plates, open rings, and the long French pointed arms of the closed cups.",
      [
        cup(1223, 106, 24, "pointed"),
        cup(1345, 99, 29, "plate"),
        cup(1421, 102, 36, "pointed"),
        cup(1506, 103, 36, "ring"),
        cup(1593, 103, 36, "ring"),
        cup(1687, 103, 36, "pointed"),
        cup(1780, 103, 36, "pointed"),
        cup(1883, 102, 36, "ring", 1881.5, 182.3),
        cup(1991, 102, 36, "ring", 1989.5, 181.8),
        cup(2104, 102, 36, "ring", 2103.3, 180.5),
      ],
    ],
    [
      "G-sharp paddle and the raised side B-flat lever crossing the adjacent key arm.",
      [
        shape("M1630 161V72C1628 59 1616 53 1600 48C1586 43 1574 35 1572 24C1570 11 1581 7 1595 10C1620 12 1635 30 1640 55L1643 75V161Z"),
        wash("M1573 24Q1583 33 1604 39Q1625 44 1634 63Q1621 51 1601 47Q1581 41 1573 24Z", 0.38),
        shape(
          "M1723 182C1721 164 1728 150 1748 148H1798Q1808 148 1808 140V133Q1807 119 1819 118Q1834 115 1834 131Q1833 151 1819 156Q1813 159 1800 159H1752Q1735 159 1735 182Z",
        ),
        line("M1810 129Q1820 133 1831 126", 0.48),
      ],
    ],
    [
      "B foot. Three cups project out from their chimneys; their pointed arms cross the near faces.",
      [
        shape("M2162 113Q2169 103 2183 103H2679Q2677 116 2655 119H2171Z", 0.65),
        ...[2177, 2266, 2401, 2517, 2658].map((x) => postStem(x, 103, 96)),
        hingeTube(2279, 82, 2535, 83, 7.3),
        hingeTube(2177, 102, 2658, 103, 9.3),
        shape("M2178 65C2178 56 2195 51 2215 52Q2252 52 2256 65V79Q2251 94 2216 94Q2182 93 2178 80Z"),
        oval(2217, 64, 38, 10),
        ring(2217, 63, 26, 6, 0, 0.48),
        shape("M2217 61L2223 66L2227 91V109H2220V91Z"),
        ...[2177, 2266, 2401, 2517, 2658].map((x) => bearing(x, 103, 8.5)),
        shape("M2201 93L2200 179Q2200 192 2191 193Q2165 196 2159 187Q2154 177 2159 158Q2161 145 2174 140Q2192 133 2192 118V96Z"),
        roller(128, 2277),
        roller(149, 2291),
        shape("M2207 161Q2229 166 2259 161L2276 156L2304 165V173Q2286 171 2275 181Q2261 194 2235 194Q2208 194 2204 185Z"),
        ...[
          [2534, 78, 108],
          [2303, 95, 165],
          [2291, 95, 162],
          [2277, 78, 157],
        ].map(([x, top, end]) => shape(`M${x - 4} ${top}L${x} ${top - 5}L${x + 5} ${top + 1}L${x + 4} ${end}H${x - 5}Z`, 0.67)),
        oval(2281, 157, 9.3),
        wash("M2273 159Q2282 164 2290 156Q2289 167 2280 167Q2274 166 2273 159Z", 0.22),
        ...[2346, 2478, 2618].map((x) => footCup(x, 165)),
      ],
    ],
  ],
};
