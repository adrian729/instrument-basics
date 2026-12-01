// Uebel 740, low C. The bass is seen from the treble-key side. The front
// plates break the upper outline and the thumb mechanism peeks out below.
// The page rotates this view clockwise. See the references in README.md.
import { band, bar, cup, line, oval, post, rect, ring, roller, shape, tube } from "./lib.mjs";

const fill = d => ["fill", d];
const shade = (d, opacity) => ["shade", d, opacity];
const hidden = d => ["hidden", d];

// The beak and reed enter a single-screw ligature. The reed follows the
// long, nearly straight table. The other edge curves away towards the tip.
const mouthpiece = [
  shape("M146 291Q154 294 175 318L135 373Q126 383 113 390L84 420Q81 422 81 417L90 362Q92 351 102 340Z"),
  shade("M146 291Q154 294 175 318L135 373Q126 383 113 390L84 420Q81 422 81 417L90 362Q92 351 102 340Z", .69),
  shade("M92 360L141 298Q133 318 108 353L83 417Z", .78),
  line("M84 416Q107 385 124 368", .54),
  shape("M111 330Q122 347 154 354L145 370Q123 370 101 351Z"),
  shade("M103 348Q121 359 149 363L145 370Q123 370 101 351Z", .58),
  shape("M149 357Q155 353 160 360L161 365L135 390L115 389Q131 378 144 362Z"),
  shade("M149 357Q155 353 160 360L161 365L135 390L115 389Q131 378 144 362Z", .70),
  cup(155, 363, 4.5, 3.6, 31),
  line("M153 362L156 364", .5),
  cup(143, 378.2, 3.3, 2.6, 32),
];

// Both bends are part of the neck. Its inner and outer walls meet only at
// the two sockets. The sleeve, brace and thumb screw sit on top of it.
const neck = [
  shape("M59 232L63 232L65 254Q63 257 59 255Z"),
  shape("M76 197C47 196 31 200 17 214C6 225 1 241 6 256C12 273 30 284 56 284L140 283C152 283 159 288 160 295Q160 301 154 305L149 312L169 326C183 313 190 299 186 283C182 263 169 252 145 252L54 253C38 253 31 251 32 245C34 235 47 233 71 234L79 234Z"),
  shade("M8 253C7 235 21 217 40 211Q52 206 74 207L75 214Q39 210 23 227Q10 240 8 253Z", .48),
  shade("M34 245Q33 257 57 258L143 256C165 256 179 269 183 287Q183 299 176 311C182 289 169 268 146 265L56 268Q30 267 28 252Z", .43),
  line("M59 234Q57 246 60 253M62 258L63 283M89 253L90 283M143 252Q148 266 145 283", .47),
  shape("M146 295Q155 313 173 314L178 318Q178 324 172 327L150 355Q132 353 117 337L141 302Z"),
  shade("M143 300Q145 309 150 313L126 345L117 337Z", .46),
  line("M142 302Q151 320 174 322M125 327Q138 342 156 346", .58),
  shape("M113 246Q113 242 119 243L146 243Q151 243 151 247L147 251H143V247L121 247L120 252H115Z"),
  line("M117 245L146 245", .43),
  tube("M80 283L79 296", 2.8),
  cup(80, 301, 4.8, 7, -28),
  band(69, 87, 190, 245, 1.8, [74, 81]),
  shade("M71 196Q79 193 87 197V207Q76 204 70 210Z", .34),
  shape("M20 214C21 205 28 199 39 198L51 197Q55 191 60 191L66 194L67 208Q41 207 22 215Z"),
  shade("M22 212Q37 203 65 203V207Q41 206 22 214Z", .38),
  rect(59.3, 187.4, 65.4, 196.2, 1.8),
  line("M60 190H64", .5),
];

// The grenadilla shows between the keys and along the extension. Broad
// planes of ink leave the polished metal legible at the guide's size.
const wood = "M87 192Q387 193 700 192L1723 190.6Q1731 211 1724 240L700 244L87 244Z";
const body = [
  shape(wood), shade(wood, .53),
  shade("M87 192L696 193L1723 190.6Q1727 197 1727 202L699 205L87 208Z", .34),
  shade("M87 239Q558 234 756 234L1726 231L1724 240L700 244H87Z", .63),
  shade("M91 209C360 204 531 205 681 207C479 207 239 212 91 215Z", .14),
  shade("M1070 208Q1435 202 1718 205Q1451 207 1070 212Z", .21),
  band(686, 703, 190.5, 245, .8, [690, 698]),
];

// A silver pad cup has a shallow skirt below the rim. The arm is soldered
// on the face. The finger plates have a narrow waist at the hinge instead.
function pad(x, y, rx, ry, arm) {
  return [
    cup(x, y + 1.5, rx, ry),
    cup(x, y, rx, ry),
    shade(`M${x-rx} ${y}Q${x-1} ${y+ry} ${x+rx} ${y-1}Q${x+rx-2} ${y+ry} ${x+1} ${y+ry}Q${x-rx+1} ${y+ry} ${x-rx} ${y}Z`, .24),
    bar([x, y], arm, Math.min(7, rx / 2), ry * .8, 2),
  ];
}

function plate(x, y, rx, ry, hinge, bore = 0) {
  const [hx, hy] = hinge;
  return [
    shape(`M${x-6} ${y+ry-3}Q${x-2} ${y+ry+1} ${hx-2} ${hy+1}L${hx+3} ${hy+1}Q${x+2} ${y+ry+2} ${x+7} ${y+ry-3}Z`),
    cup(x, y + 2, rx, ry), cup(x, y, rx, ry),
    shade(`M${x-rx+1} ${y+1}Q${x} ${y+ry-2} ${x+rx-1} ${y-2}Q${x+rx-1} ${y+ry-1} ${x} ${y+ry}Q${x-rx+2} ${y+ry-1} ${x-rx+1} ${y+1}Z`, .37),
    ...(bore ? [ring(x, y, bore + 1.8, bore * .76 + 1.6, 0, .45), fill(oval(x, y, bore, bore * .76)[1])] : []),
  ];
}

const register = [
  tube("M361 248H436", 3),
  post([364, 253], 2.8, [365, 242]), post([433, 252], 3.2, [434, 241]),
  shape("M386 242Q391 241 398 242L403 247H425Q421 251 412 252L394 252Z"),
  tube("M400 242V257", 2),
];

const upper = [
  // Automatic register linkage on the spine; telescoping barrels at the pivots.
  shape("M93 192V182Q93 179 96 179H107V183H99V193Z"),
  tube("M97 183L313 182", 3.5),
  tube("M117 189H379", 3),
  ...[117, 202, 303, 320, 377].map(x => post([x, 184], 2.9, [x, 196])),
  tube("M131 182H201", 4), tube("M218 182H298", 3.3),
  // The throat levers turn onto two cups at different depths.
  tube("M410 198L410 218", 3.5),
  cup(410, 198.5, 10.1, 8),
  pad(281, 199, 11, 8, [304, 185]), pad(322, 210, 10.5, 7.5, [321, 184]),
  shape("M307 190C336 190 367 190 385 184C396 180 410 177 427 179Q436 180 438 185Q422 190 402 190L386 188Q364 194 307 194Z"),
  shape("M365 193Q385 191 398 185C408 181 428 187 439 197Q443 202 436 202Q415 199 399 191L366 198Z"),
  shade("M397 185Q411 183 435 198Q415 195 397 189Z", .41),
  // Four trill keys, staggered along the side. The long rods step round
  // the tenon and terminate at the four touches just below it.
  post([253, 194], 3.2, [253, 219]),
  post([364, 205], 2.7, [364, 196]),
  post([399, 217.8], 3, [399, 210]),
  post([675, 217.8], 3, [675, 210]),
  tube("M247 219.5H683", 4.7),
  oval(246.5, 219.5, 3.5), oval(684, 219.5, 3.6),
  tube("M193 229H588Q601 229 613 231L741 231", 4.6),
  tube("M235 238Q242 234 252 234H582Q595 234 606 236H753", 3.8),
  tube("M456 241Q463 238 474 238H572Q585 238 600 241H772", 3),
  tube("M551 244Q560 241 577 243L624 246H786", 3.1),
  pad(192, 229, 10.4, 9.6, [214, 229]),
  pad(235, 238, 10.2, 6.7, [253, 234]),
  pad(455, 241.5, 9.4, 5.2, [473, 238]),
  pad(549, 244, 8.6, 4.7, [566, 242]),
  rect(441, 214, 528, 220.5, 1.8), rect(557, 214.7, 678, 220.7, 1.8),
  tube("M451 184H544", 2.6),
  plate(456, 193, 14, 10.2, [458, 217], 1.8),
  plate(514, 194, 14.4, 10.6, [514, 216], 5.5),
  plate(565, 189, 12.8, 9.6, [563, 216]),
  shape("M478 181Q487 181 489 188Q490 195 483 202Q476 207 476 200Q480 190 478 181Z"),
  shape("M537 181Q547 182 548 189Q547 197 539 202Q532 205 535 197Q539 188 537 181Z"),
  pad(612, 197, 12, 10.2, [612, 216]),
  pad(661, 198, 12.7, 10.6, [661, 217]),
];

// The left-hand table lies nearly edge-on. Its blades overlap, and widen
// into separate spoons as they approach the fingers.
const table = [
  // The transfer bars cross the tenon behind the touches.
  shape("M637 174L889 175Q909 175 910 187L909 199Q908 208 900 209Q895 208 897 204Q901 194 898 186Q896 182 886 182L714 181L708 177L637 178Z"),
  shape("M577 176Q585 184 606 184L667 187Q677 187 678 191Q669 192 658 191L601 190Q582 189 577 182Z"),
  shape("M601 175Q615 180 642 180H701Q708 180 710 184L720 184V188H711Q707 188 706 185H647Q617 186 601 181Z"),
  // C-sharp has a round lip. The two adjacent spoons have a roller
  // between them. The auxiliary levers have smaller, off-axis touches.
  shape("M570 174Q568 168 576 166Q584 164 589 168L589 178Q587 184 582 184Q575 182 570 174Z"),
  shade("M572 174Q577 178 587 176Q588 182 582 182Q576 181 572 174Z", .27),
  shape("M592 169Q597 164 608 165L617 168L614 175Q603 178 592 176Q589 173 592 169Z"),
  shape("M594 180Q601 176 615 175L621 175Q624 183 616 186Q606 188 596 186Q593 184 594 180Z"),
  roller([599, 176.7], [614, 174.8], 3.1),
  shape("M616 166C620 160 628 155 637 153Q645 152 647 156Q648 161 639 164L622 170Q617 171 616 166Z"),
  shade("M621 166Q636 161 645 156Q644 162 621 169Z", .29),
  shape("M627 178Q632 173 641 173L651 176Q654 179 648 181L636 182Q629 182 627 178Z"),
  post([724, 171], 3.8, [723, 193]),
  rect(712, 176, 717, 185, 1),
];

const rightHand = [
  tube("M744 219H948", 4), tube("M855 225H943", 4.5),
  ...[773, 852, 890, 919, 1003].map(x => post([x, 233], 3.1, [x, 245])),
  pad(744, 198, 12.5, 10.3, [745, 221]),
  // Four differently shaped trill touches. Their necks belong to the
  // corresponding rod, so the negative space between them stays open.
  shape("M731 220Q735 213 741 216Q747 219 745 225L741 231H735Z"),
  shape("M742 233Q742 222 747 216Q751 212 754 218Q759 230 751 242Q747 245 744 240Z"),
  shape("M759 236Q760 222 768 216Q773 214 775 222Q779 234 770 243Q762 247 759 236Z"),
  shape("M779 232Q784 223 795 223Q800 223 798 232Q797 242 788 246Q781 247 778 242Z"),
  shape("M797 240Q802 232 812 231Q824 232 832 236L845 238L850 244Q827 240 810 240L799 244Z"),
  plate(828, 193, 12.1, 10, [830, 219]),
  plate(878, 194, 15, 11.6, [876, 223], 6.4),
  plate(929, 193, 12, 10.1, [930, 220]),
  shape("M873 223Q876 221 878 224L875 246Q874 249 871 247Z"),
  shape("M898 224Q901 222 902 226L900 246Q899 249 896 247Z"),
  oval(873, 246.8, 2.1, 1.7), oval(898.3, 246.2, 2.1, 1.7),
  // Two spoons and the paired dark rollers of the German right pinky.
  cup(960, 239, 16.8, 13.4),
  shade("M943.5 239Q958 242.5 975 232Q980 244 964 251Q952 253 943.5 239Z", .32),
  tube("M952 202L957 212M971 204L976 214", 2.4),
  shape("M941 223C943 215 951 204 958 204Q964 203 966 208L963 229Q962 236 957 237Q947 237 942 234Z"),
  shape("M974 226Q976 213 979 209Q983 205 987 209Q994 219 991 234Q990 240 983 240L972 235Z"),
  cup(968, 205, 3.1, 3), line("M966.9 205.8L969.2 204.4", .43),
  roller([967, 214], [964, 230], 4.9),
  roller([973, 215], [970, 231], 4.9),
];

function backCup(x, stop) {
  return [
    shape(`M${x-15} 239Q${x} 236 ${x+16} 240L${x+17} 244Q${x+15} 250 ${x-5} 249Q${x-17} 248 ${x-18} 244Z`),
    line(`M${x-17} 243Q${x} 249 ${x+16} 243`, .6),
    ...(stop ? [shape(`M${x+8} 248L${x+13} 247L${x+17} 253L${x+11} 257Z`), fill(rect(x+8, 254, x+22, 260, 2)[1])] : []),
  ];
}
const extension = [
  // The broad back face, rolled inside edge, and the independent cup
  // visible through the arch. A narrow tab runs from that cup to the axle.
  shape("M632 162L896 164C911 164 917 180 938 180H984C998 180 999 164 1019 163C1042 161 1046 181 1061 181H1203L1205 190H1043C1039 190 1041 177 1031 175C1022 172 1010 174 1006 178C1002 182 1004 188 998 191H942C919 191 914 180 897 175L641 171Z"),
  shade("M902 169Q919 183 938 183H984C999 183 1003 167 1019 166C1040 164 1046 184 1061 184H1201V189H1044Q1040 174 1031 173Q1017 169 1007 174Q1001 178 999 188H941Q924 188 903 172Z", .62),
  shape("M1002 191C1005 178 1011 174 1022 174C1033 174 1039 178 1040 184L1043 191L1039 191Q1037 181 1030 179C1020 175 1009 179 1006 190Z"),
  shape("M1005 192Q1009 185 1021 185Q1030 185 1034 192L1032 194H1006Z"),
  shade("M1006 192Q1018 187 1030 191L1032 194H1006Z", .36),
  // Both axles finish in screw heads. The end lever turns in a pedestal
  // on the shoulder of the body and flares onto a tilted disc.
  tube("M952 195H1172", 3.4), tube("M970 203.8H1196", 3.2),
  ...[955, 970, 1068].map((x,i) => post([x, i === 1 ? 204 : 195], 2.8, [x, i === 1 ? 195 : 202])),
  shape("M1021 181Q1023 180 1024 183L1029 191L1028 200Q1025 202 1024 198L1025 192Z"),
  shape("M1134 192L1134 177Q1135 173 1140 173Q1145 173 1146 177L1146 192Z"),
  shade("M1136 176Q1138 174 1140 175V192H1136Z", .36),
  shape("M1159 181Q1161 179 1163 181L1163 187L1167 194L1164 196L1159 189Z"),
  cup(1174, 195, 4.1, 3.6), line("M1172.4 196L1175.7 194", .48),
  cup(1197, 204, 4.2, 3.7), line("M1195.2 205L1198.4 203", .48),
  shape("M1201 181L1232 180Q1238 184 1245 183L1277 179L1263 187L1237 190L1211 191Q1211 187 1207 186H1200Z"),
  rect(1200.5, 176.8, 1204.3, 185.4, 1),
  cup(1233.5, 193, 4.6, 1.8),
  shape("M1231 192L1232 187L1235 186L1236 192Q1234 194 1231 192Z"),
  cup(1234, 185.2, 4.1, 4.1), line("M1232.8 186.7L1235.3 183.5", .55),
  shape("M1260 186C1264 182 1273 179 1283 179Q1291 179 1294 182L1295 185Q1283 190 1264 190Q1260 190 1260 186Z"),
  line("M1261 186Q1280 187 1293 182.8", .58),
  shade("M1262 187Q1278 187.8 1294 183.5L1294 185Q1280 190 1264 189.4Z", .37),
  // These cups have cranked arms. Their pivots cross the axle and their
  // feet blend into the crown of the cup. The little return has a screw.
  tube("M792 244Q808 241 833 242H1003", 3.4),
  cup(1037, 238.8, 16, 12.2),
  shade("M1022 241Q1039 249 1052 236Q1051 247 1038 250Q1028 250 1022 241Z", .27),
  shape("M997 240H1010Q1015 237 1021 237L1037 240L1020 241L1016 240Q1012 243 1006 243H997Z"),
  cup(1105, 237, 15.7, 13.8), cup(1185, 237.8, 16, 13.8),
  shape("M1101 190Q1104 186 1105 191L1105 211L1107 224Q1107 230 1105 235L1103 237L1104 226L1101 206Z"),
  shape("M1182 188L1185 187L1190 199Q1190 213 1189 225L1185 238L1186 222L1186 201Z"),
  shade("M1105 237L1109 224Q1122 226 1120 239Q1119 245 1115 247Z", .29),
  shade("M1185 238L1190 225Q1202 229 1200 241L1193 248Z", .29),
  shape("M1081 200Q1082 197 1084 199L1085 237L1097 238L1098 243L1082 243Q1080 242 1081 239Z"),
  oval(1097.8, 242.6, 2.6),
  backCup(1378, true), backCup(1473, true), backCup(1571, true), backCup(1678, false),
];

// The shoe of the thumb rest and two touch edges are visible. All four
// touches sit under the thumb rest; the rear inset shows a traditional layout.
const rear = [
  shape("M803 242Q812 234 820 236Q830 239 832 245L830 250L804 250Z"),
  shape("M842 239L854 238L856 246Q856 252 849 253Q843 253 842 249Z"),
  shape("M862 240L876 240L876 247Q875 254 868 255Q861 255 861 250Z"),
];

// The rear peg axis follows the two exposed edges below the bow in the
// front photo. The wood, socket and bow cover the shaft and its clamp.
const peg = [
  shape("M1575 192Q1570 196.7 1575 202L1928 198.4L1928 187.8Z"),
  shade("M1575 198.8L1928 195.3V198.4L1575 202Z", .26),
  // Only the crown of the clamp peeks through the gap beside the wood.
  shape("M1709 191Q1708 187.5 1712.5 185.9Q1721 184.6 1728.6 188L1733.4 190.5L1757 190.5L1767 191.8L1767 202.4L1709 202.9Z"),
  line("M1715.5 185.6Q1718 188.5 1718 192M1723 186.2Q1725.4 188.8 1725.2 191.2", .46),
  shape("M1920 188Q1920 185 1924 184L1947 177C1956 177 1963 183 1963 192Q1963 202 1951 206L1925 202Q1921 201 1921 198Z"),
  shade("M1920 188Q1920 185 1924 184L1947 177C1956 177 1963 183 1963 192Q1963 202 1951 206L1925 202Q1921 201 1921 198Z", .82),
  line("M1927 186Q1925 194 1928 201", .56),
];

const bell = [
  // The near leg of the return hides the peg all the way to the bow.
  shape("M1749 190.3L1778 190.2C1789 190.2 1798.9 189.4 1800 187.8C1799 185.2 1791 184.5 1780 185L1765 186C1689 188 1613 186 1537 160L1493 151L1575 58C1608 107 1678 124 1767 129L1793 132C1814 134 1827 140 1839 152C1850 164 1853 181 1845 198C1837 219 1811 233 1761 234.5L1749 235Z"),
  shade("M1547 145C1589 157 1632 171 1690 172C1726 172 1750 170 1773 174L1771 184C1687 188 1616 186 1537 158Z", .38),
  shade("M1552 153C1613 177 1707 180 1758 175C1715 184 1618 186 1552 153Z", .53),
  shade("M1777 182C1793 171 1827 181 1831 197L1823 201C1821 190 1808 181 1789 182Q1781 182 1777 184Z", .42),
  shade("M1756 224C1790 227 1815 220 1827 205L1836 208C1820 228 1793 232 1756 234Z", .46),
  line("M1824 145Q1848 162 1847 184", .42),
  shape("M1766 128.5L1777 129.5C1782 140 1782 166 1779 179Q1777.5 185 1773.5 185.5L1766 186Q1775 165 1772 143Q1771 134 1766 128.5Z"),
  line("M1769 130Q1779 153 1769.3 184.5", .44),
  // Rolled, oblique lip. A crescent of inner wall wraps towards the
  // deep part of the bore. Both follow the same perspective as the rim.
  cup(1519, 89, 96.5, 57, -54),
  ring(1519, 89, 93.3, 54.2, -54, .52),
  shade("M1450 121C1454 89 1476 48 1507 26C1530 9 1551 7 1567 15C1534 8 1490 48 1471 92C1458 122 1459 147 1476 157C1482 162 1494 164 1505 161C1472 176 1446 162 1450 121Z", .44),
  shade("M1474 133C1480 99 1508 61 1535 46C1555 35 1574 35 1582 48C1590 66 1574 105 1547 133C1523 157 1494 168 1480 156Q1471 150 1474 133Z", .17),
  shade("M1478 137C1485 105 1515 65 1542 51C1561 41 1575 42 1580 52C1565 43 1548 51 1529 67C1502 89 1482 122 1484 145Q1485 152 1491 157Q1476 154 1478 137Z", .45),
  shade("M1511 153C1533 146 1560 118 1573 88Q1582 67 1577 56C1591 73 1569 114 1547 136Q1527 155 1511 153Z", .34),
  line("M1475 133C1482 98 1512 61 1539 47Q1562 35 1574 42", .52),
  // The ferrule steps down onto the bow. Its two fine grooves follow
  // the curvature of that sleeve; the outer edge is drawn only once.
  shape("M1720 190.3Q1739 189.2 1753 190Q1757 190.5 1762 194C1768 201 1769 223 1763 234Q1760 239 1755 240L1721.5 241C1731 232 1731 204 1720 190.3Z"),
  shade("M1727 203.5Q1744 202 1765 203.5L1766 207Q1743 205.5 1728.4 208Z", .34),
  shade("M1727.7 230Q1745 226 1765.1 227.8Q1764.5 232 1762 235Q1746 234 1725.5 236Z", .27),
  line("M1737.2 190.6C1745 202 1746 226 1737.4 239.8M1742.8 190.5C1750 204 1751 225 1743.2 239.6", .58),
  // The oblique fitting projects from the bow on a short metal collar.
  shape("M1818.1 204.8Q1821 198 1831.6 197.5Q1837.5 197.1 1840.3 201.4L1842.1 206.1L1819.9 214Z"),
  cup(1830.2, 209.4, 12.1, 7.2, -23),
  shade(cup(1830.2, 209.4, 10.4, 5.7, -23)[1], .75),
  shade("M1821 212Q1831 212 1838.8 204.8Q1838 212 1827.5 215Q1822 215 1821 212Z", .42),
];

const farSide = [
  hidden(oval(454, 235, 10.5, 6.3)[1]),
  hidden("M409 241Q417 228 434 229Q445 231 439 238Q429 243 417 241"),
];

const label = (key, text, at, to) => ({ key, text, at, to });
const finger = (key, n, at, to) => ({ key, n, at, to });
// Player's view, mouthpiece up. Hardware traced from Thomann's rear photo
// 18987113 of the 740 Mopane. The pitches illustrate the traditional order.
const rearWoodEdge = "H18.6V-21.8Q18.6 -20.1 17.4 -18.3Q16.7 -17.3 16.7 -15.6V-9Q16.7 -7 18.5 -4.4V64";
const rearWood = "M-12 -64" + rearWoodEdge + "H-12Z";
const rearView = {
  from: [859, 248], r: 32.4, at: [22, 1114], zoom: 4.05,
  detail: {
    center: [2.6, 4.5], ry: 55.5,
    parts: [
      shape(rearWood), shade(rearWood, .48),
      shade("M11 -64" + rearWoodEdge + "H11Z", .30),
      // The adjustable rest: mounting plate, screw, slide and curved shelf.
      shape("M1.5 -31Q.1 -29 -3.5 -27Q-6 -25.5 -5.3 -22.2Q-4.8 -18 2.5 -18Q10.4 -18 11.5 -22Q12.7 -25.8 8.5 -28Q5 -30 4.7 -32Z"),
      oval(-1.6,-23.4,1.35), oval(8.5,-23.4,1.35),
      rect(1.4,-50,4.2,-15.5,1.3), rect(.5,-40.5,5.2,-39.4,.4),
      cup(2.9,-23.3,4,4.3), line("M.4 -24.4Q1 -26.8 3.3 -26.8", .45),
      shape("M-4.2 -17.1Q2.9 -13.6 10.7 -17.2L10.6 -16.3Q3.4 -11.9 -4.4 -16Z"),
      // Side of the joint. The guard curves back to the outside of the
      // upper bearing; the bearing screws sit crosswise to the long rods.
      tube("M-24.5 -56V.2Q-24.5 4 -20.5 4.3L-14.4 5", .95),
      tube("M-17.5 -55L-17.2 .3Q-17 3.4 -14.4 4.3V14.1", 1.15),
      tube("M-23 -34H-11.8", 1.8), cup(-21.8,-34.2,2.1,2.1),
      line("M-22.9 -33.4L-20.9 -35.1", .48),
      // The long lever beside the thumb paddles, from its sloping upper
      // touch to the barrel at its foot. The side bevel follows the waist.
      tube("M20.2 -64L20.1 -5.8", 1.65),
      tube("M20.3 -5.8L20.2 12.6M19.7 14.8L19.6 64", 1.15),
      rect(18.9,1.3,21.2,3.8,.4), rect(18.8,5.1,21.1,8.2,.6),
      rect(18.7,24.2,20.9,25.8,.6), rect(18.5,27.7,21.4,31.7,.45),
      tube("M26.6 34.6L26.3 63", 1.45),
      rect(25.6,35.6,27.6,39.6,.4), line("M25.4 41.1L27.3 41.2", .48),
      shape("M23 -5.3L26.3 -5.4L24.6 4.5Q23.8 7.5 24.7 9.6Q25.6 11.6 25.3 14.8L25.2 18.5Q25 23.7 25.8 28.7L26.1 31.7L25 32.7L23.1 32.5Q23.1 31.6 21.8 31.1L21.4 21.5Q21.2 18.5 20.1 16.2Q19.1 15.1 19.5 12.7L20.1 10.4Q21.6 5.2 23 -5.3Z"),
      shade("M23.4 -4.8L25.4 -5L23 7.1Q22.7 8.6 23.6 10.8Q21.7 10.2 20.6 11.8L21.3 8.8Z", .27),
      shade("M21.5 16.1L23.5 15.7L24.9 31.6L23.4 31.6L22.1 30.7L21.9 21.1Z", .29),
      line("M26 -5Q25.7 -1 24.2 5.7Q23.6 8.3 24.5 10.5M24.2 16.3Q24.2 22 25.4 31.1", .48),
      // The slot and roller sit on the sloped face. Its rolled lip wraps
      // down the right flank and the axle end shows at the lower corner.
      shape("M20.6 -5.7Q21 -12.1 23.1 -19.2Q23.5 -20.1 24.7 -19.8L26.2 -19.5Q26.5 -16.7 27.1 -14.4L27.5 -12Q28 -10.2 26.4 -8.6L25.1 -5Q24.2 -3.4 22.7 -3.7L21.2 -4.7Z"),
      shade("M22.7 -4.7Q24.2 -4.8 24.7 -7Q25.2 -8.9 26.5 -10Q27.2 -10.7 27.5 -12Q28 -10.2 26.4 -8.6L25.1 -5Q24.2 -3.4 22.7 -3.7Z", .42),
      fill("M24 -18.1L25.9 -18.2L24.4 -9.1L22.6 -9.2Z"),
      shape("M23.2 -15.6Q24 -15.9 25.3 -15.6L25 -13.1Q24 -12.7 22.9 -13.1Z"),
      cup(23.65,-11.8,.9,1.4,10), line("M21.7 -6.2L23.3 -5.9", .5),
      // The pivot has a backing washer and its own slotted screw head.
      tube("M18 14L21.1 14.1", 1.5), cup(18.5,14,1.05,1.85),
      cup(21.3,14,2.38,2.65), cup(21.25,14.1,1.75,1.85),
      shade("M19.7 14.6Q21.1 16.1 23 14.2Q22.5 16.1 21.2 16Q20.2 16 19.7 14.6Z", .38),
      line("M19.9 13.9L22.5 14.25", .85),
      // Fork and transverse barrel, with the spindle behind their joint.
      shape("M21.9 31.2L23.5 31.5Q23.9 31.6 23.8 32.6V34.5L26.6 34.4L26.5 36.1L22.6 36.2Q21.8 36 21.9 34.9Z"),
      shape("M23.5 32.6Q25.5 32.8 27.2 31.9L28 32.3L28.1 34.8Q26 35.4 23.5 35Q22.9 34.3 23.5 32.6Z"),
      shade("M23.4 34.1Q25.5 34.5 28 33.9V34.8Q26 35.3 23.5 35Z", .44),
      shape("M28 32.3Q28.9 32.4 29.1 33L28 33.8Z"),
      tube("M-28.1 -61L-27.8 45Q-27.8 51.3 -22.3 54.4H-16.7", .9),
      cup(-21.7,54.4,2.1,2.3), line("M-22.6 55.1L-20.8 53.8", .45),
      tube("M-16.7 18Q-22.5 20 -22.4 25.5V42.8Q-22.4 48 -16.7 49.3", .95),
      // Two staggered banks of keywork. The outer spoons turn into long
      // sleeves. The short roots of the inner pair disappear behind them.
      tube("M-16.7 17.5V61", 1.75), tube("M-13.6 17V61", 1.55),
      tube("M-9.9 28.7V61", 1.7), tube("M-7.1 29.5V61", 1.55),
      tube("M-21.4 16.2L-15.5 16.5L-12 14.7", 1.5),
      tube("M-12.5 27.2L-6.3 28.6L-3.1 26.4", 1.4),
      shape("M-16.4 16.1L-13.2 14.7Q-8.3 12.6 -4.5 13.3L3.8 13.1L4.1 15.1L-4.9 16.3Q-12.1 15.8 -15.7 18Z"),
      shape("M-10.4 28.2L-7.5 26.4Q-4.5 24.9 .1 25.7L8.7 25.5L8.8 27.5L.8 28.5Q-5.8 27.4 -9.6 30.1Z"),
      ...[[-21.6,16.3],[-16.8,16.4],[-9.8,28.5]].map(([x,y]) => cup(x,y,2.15,2.3)),
      rect(-17.8,13.3,-15.6,14.4,.3), rect(-10.8,25.5,-8.7,26.6,.3),
      line("M-22.5 17L-20.7 15.6M-17.5 15.9L-16 16.5M-10.6 28L-9.1 28.5", .46),
      shape("M-15.1 48V24.5Q-15.2 19.2 -11.2 16.4L-7.8 15.4L-9.2 22.6Q-13 22.7 -13.1 24.9V47.6Q-13.9 48.6 -15.1 48Z"),
      shape("M-8 50.2V35.8Q-8.2 31.7 -4.5 28.6L-1.6 27.4L-2.6 33.2Q-6 33.4 -6.1 36.2V49.6Q-6.9 50.7 -8 50.2Z"),
    ],
    touches: [
      { key: "low-e-flat", text: "E♭", at: [5.2,15.9], d: "M-.6 11.7Q3.1 10.5 6.9 10.5Q10.6 10.3 11.4 14.1Q12.1 17.4 9.6 19.6L3.2 22Q1.5 22.7 1.2 21.3Q2.2 17.4 -.4 14.1Q-1.7 12.3 -.6 11.7Z" },
      { key: "low-c", text: "C", at: [-5.7,18.3], d: "M-14.6 23.2Q-14.2 18.1 -10 15.1Q-6.5 12.5 -2.9 12.7Q.3 12.9 .8 16.8Q1.8 21.7 -3.3 23.1Q-5.8 24 -9.1 23.5Q-13 22.7 -14.6 23.2Z" },
      { key: "low-d", text: "D", at: [9.5,27.7], d: "M4 23.8Q8.3 21.8 12.6 22.1Q16 22.2 16.1 26.2Q16.6 30.1 13.4 31.5L7.1 33Q5.5 33.5 5.5 31.9Q6.6 28.4 4.1 25.6Q3.4 24.5 4 23.8Z" },
      { key: "low-c-sharp", text: "C♯", at: [-1,30.4], d: "M-6.9 34.8Q-6.5 30.1 -3.6 27.5Q-.4 24.6 2 24.7Q5 24.4 5.4 28.1Q6.7 33.4 1.8 35.1Q-.4 36 -3 35.5Q-6.3 34.6 -6.9 34.8Z" },
    ],
  },
  notes: [
    { at: [22, 837], text: ["RIGHT THUMB"], hand: true },
    { at: [22, 867], text: ["Back view · mouthpiece up"] },
    { at: [-63, 894], text: ["thumb rest"], to: [-3.7, -16.3] },
    { at: [22, 1356], text: ["Example note layout"] },
  ],
};

export default {
  head: [
    "German-system bass clarinet, F. Arthur Uebel model 740. After Uebel’s “FAU Bass dt.jpg”",
    "(Wikimedia Commons, CC BY-SA 4.0), with the keywork and viewing angle checked against",
    "Thomann’s photograph 5919971 of the 740. Drawing shared under CC BY-SA 4.0.",
    "Built by scripts/drawings/german-bass-clarinet.mjs.",
  ],
  width: 1968, height: 425, scale: .54, box: [-115, -14, 640, 1982],
  marks: [
    label("register", "register key", [426, 235], [42, 390]),
    label("thumb", "thumb plate", [454, 235], [42, 446]),
    label("g-sharp", "side G♯", [413, 184], [393, 353]),
    label("a-key", "A", [431, 197], [351, 411]),
    finger("left1", 1, [456, 193], [342, 456]),
    label("sliver-f", "sliver F", [483, 192], [454, 484]),
    finger("left2", 2, [514, 195], [342, 515]),
    label("sliver-e-flat", "sliver E♭", [542, 192], [454, 540]),
    finger("left3", 3, [565, 189], [342, 570]),
    label("side1", "1", [736, 221], [38, 682]),
    label("side2", "2", [749, 231], [38, 717]),
    label("side3", "3", [768, 230], [38, 752]),
    label("side4", "4", [790, 234], [38, 787]),
    finger("right1", 1, [828, 193], [342, 828]),
    finger("right2", 2, [878, 194], [342, 878]),
    label("sliver-b-flat", "sliver B♭", [904, 201], [454, 906]),
    finger("right3", 3, [929, 193], [342, 937]),
    label("right-g-sharp", "G♯", [953, 224], [342, 980]),
    label("right-f", "F", [983, 225], [342, 1019]),
  ],
  notes: [
    { at: [366, 37], text: ["neck"], to: [24, 215] },
    { at: [-41, 183], text: ["mouthpiece"], to: [102, 377] },
    { at: [55, 282], text: ["upper joint"], to: [281, 236] },
    { at: [41, 354], text: ["left thumb, behind"] },
    { at: [392, 315], text: ["LEFT HAND"], hand: true },
    { at: [38, 646], text: ["side keys"] },
    { at: [452, 853], text: ["RIGHT HAND"], hand: true },
    { at: [57, 1422], text: ["lower joint"], to: [1410, 232] },
    { at: [478, 1588], text: ["bell"], to: [1560, 119] },
    { at: [47, 1664], text: ["peg clamp, behind"], to: [1716, 188.4] },
    { at: [70, 1762], text: ["bell joint"], to: [1746, 233] },
    { at: [62, 1900], text: ["floor peg"], to: [1891, 193] },
  ],
  extra: {
    turned: true,
    insets: [rearView, {
      from: [610, 172], r: 46, at: [448, 695], zoom: 2,
      notes: [{ at: [448, 580], text: ["left pinky"] }],
      marks: [
        label("left-c-sharp", "C♯", [579, 173], [581, 625]),
        label("left-e", "E", [601, 170], [598, 665]),
        label("left-f-sharp", "F♯", [609, 183], [598, 705]),
        { ...label("lever-b-flat", "B♭ lever", [638, 158], [578, 765]), minor: true },
        { ...label("lever-g-sharp", "G♯ lever", [640, 178], [424, 810]), minor: true },
      ],
    }],
  },
  groups: [
    ["Rear floor peg, clamp and foot", peg],
    ["Rear touch edges and upper-joint register linkage", [rear, register]],
    ["Wooden joints and tenon ring", body],
    ["Mouthpiece, ligature and two-piece neck", [mouthpiece, neck]],
    ["Lower-joint extension and back pad cups", extension],
    ["Upper joint, trill linkage and left hand", upper],
    ["Overlapping left little-finger levers", table],
    ["Lower trill touches, right-hand plates and rollers", rightHand],
    ["Bell socket and bow", bell],
    ["Left thumb and register touch on the far side", farSide],
  ],
};
