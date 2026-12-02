// The German-system clarinet, from Yamaha's photo of the YCL-457II-22: the instrument from the front, the
// mouthpiece at the left once the photo is laid down (the page stands it up again: the drawing's top is the
// player's left, its bottom the player's right). Everything is in the drawing's pixels: the photo's (981 x 5000,
// turned a quarter turn, cropped from (138, 222)) by 0.425.
//
// How it's built, from the mouthpiece (what differs from the Boehm clarinet's, ./clarinet.mjs, first):
//
// - The ligature is a leather sleeve, its screw (one, with a knurled head that hangs on the player's right)
//   on the front; the bell has no ring at its rim.
// - The rings (six: every finger hole has one) turn on a rod along the player's LEFT of the upper joint, and
//   one along the player's right of the lower. Below the upper rod, two independent short hinges carry the
//   sliver keys (F between left 1 and 2, E♭ between left 2 and 3): each a paddle that hangs down beside the
//   hole below it, over a small pad.
// - The register key's cup is on the front, high on the player's left (seen from its edge at the body's edge);
//   its lever goes round the body to the rear thumb touch. The thumb's hole has no ring.
// - The A key and the side G♯ key as the Boehm's (the G♯'s touch a long spoon over the A key's; its arm crossing
//   the A key's bar to its cup).
// - The four side keys: one cup shows, at the body's edge on the player's right; their levers run down outside
//   the body, bending out round the posts, to four touches beside the joint (two round, one oval, one long).
// - The C♯ key: a wide touch at the top of the body's left, an S-shaped arm across the front to its hinge on
//   the right. A round button on the ring between the joints carries the upper joint's ring keys on to the
//   lower's.
// - Lower joint, on the front: a small pad above right 1's ring; a bigger pad between right 1 and 2, linked
//   to right 2's ring; the sliver B♭ key, a wide paddle between right 2 and 3, hinged at the top.
// - The right pinky's two keys, G♯ and F, are flat plates side by side with a black roller each where they
//   meet. G♯'s cup is on the other side of its hinge (seen from its edge at the top, under the long levers).
// - The left pinky's E/B touch carries the black roller beside the silver F♯/C♯ touch. The two teardrops
//   further out are this model's G♯ and B♭ levers.
//   Their levers run along the top, one behind another, humped over the G♯ cup, to the keys down the joint: two
//   open cups on the player's right, and the last on the left by the bell, on a see-saw.
//
// The cups behind the body and the flat springs beneath the rods are out of sight.
import { bar, between, cup, flat, line, loop, oval, P, post, rect, roller, rounded, shape, through, tube } from "./lib.mjs";
import { bore, ferrule, fingerRing, padCup, shade, toned, wood } from "./clarinets/surfaces.mjs";

// The offset ring joins its eccentric arm at the tangent on this model.
const offsetRing = (outline, x, y, opening) => [shape(outline, .76), bore(x, y, opening)];

// Shallow cups partly covered by the sliver touches reflect the adjacent
// paddle across the face. Only the exposed crescent can be seen.
function sliverCup(x, y, r) {
  const at = (u, v) => P(x + u * r, y + v * r);
  return [
    shape(oval(x, y, r, r * .98)[1], .64),
    shade(`M${at(-.93,-.36)}Q${at(-.03,-.01)} ${at(.72,-.20)}L${at(.40,.04)}Q${at(-.23,.11)} ${at(-.94,-.10)}Z`, .40),
    shade(`M${at(-.93,.22)}Q${at(-.39,1.18)} ${at(.55,.73)}Q${at(-.53,1.49)} ${at(-.93,.22)}Z`, .26),
  ];
}
// On the exposed edge the pointed end of the screw shows in the pillar head.
function pivot(x, y, radius, footY) {
  const at = (u, v) => P(x + u * radius, y + v * radius);
  return [
    post([x, y], radius, [x + .4, footY]),
    shade(`M${at(-.90,0)}Q${at(.10,.85)} ${at(.92,-.10)}Q${at(.74,1.60)} ${at(-.63,.62)}Z`, .32),
    oval(x + .1, y - .2, radius * .32, radius * .34),
  ];
}

// ---- The body ----
const body = [
  toned(shape(`${through([[213, 68.5], [190, 69.8], [150, 72], [105, 74.7], [100, 75.2], [95, 75.3], [91, 76.6], [75, 77.5], [60, 78.6], [45, 79.7], [30, 81.8], [20, 84], [10, 86.3], [5, 88.5], [1.8, 93], [0.4, 100], [0.4, 113.5], [1.8, 120.5], [5, 125.5], [10, 129], [20, 131.4], [30, 133.9], [45, 135.1], [60, 136], [75, 137.3], [91, 138.2], [95, 139.8], [100, 140.5], [105, 141.5], [150, 143.6], [190, 145.5], [213, 147.6]], 0.35)}Z`), .75),
  line("M62 79.600C80 84 85.500 98 85.500 107.500C85.500 117 80 131 62 135.200", 0.6), // (the beak's slope ends)
  line("M91 77V138M97.500 75.500V140", 0.5),
  // the ligature: its sleeve, the slit down its middle, the screw's bar and blocks, its head
  toned(shape(`${through([[102, 70], [125, 65.8], [160, 65.2], [183, 63.6], [187, 65.5], [186.5, 77], [180, 84], [172.5, 91], [170, 100], [170, 115], [172.5, 124], [180, 131], [186.5, 138], [187, 150.5], [183, 152.2], [160, 150.8], [125, 149.2], [102, 146.5], [101, 130], [101, 85]], 0.3)}Z`), .81),
  toned(rect(107, 101.5, 168, 110.5, 4), .65),
  rect(133, 77, 139.5, 152),
  rect(129.5, 82, 143, 94, 1.5),
  rect(129.5, 118, 143, 130, 1.5),
  shape("M123.5 152H151.5V172Q151.5 183 137.5 183Q123.5 183 123.5 172Z"),
  line("M130.500 155V178M137.500 155V180M144.500 155V178", 0.5),
  shade("M124.6 156L130 155V179Q126 178 124.8 174ZM146 155H150L150 171Q150 178 145 179Z", .43),
  // the barrel, the joints, the bell
  wood(between([[234, 68.6], [240, 68.9], [250, 67.7], [270, 65.2], [290, 64.4], [310, 64.2], [330, 64.6], [345, 65.4], [358, 65]], [[234, 148.6], [240, 148.5], [250, 148.3], [270, 150.4], [290, 152.1], [310, 152.8], [330, 152], [345, 151.3], [358, 151.8]]), [[234,69,148],[267,66,150],[310,65,152],[358,66,151]]),
  wood(shape("M376 65L392 65.900L420 66.600L440 66.900L550 67.500L700 66.600L966 66.200V144.200L500 146.900L480 147L440 148.300L420 148.600L400 149.600L392 150.200L376 151.600Z"), [[376,66,151],[440,67,148],[700,67,145],[966,67,144]]),
  wood(shape("M986 65.600L1300 68L1520 67.600L1560 66.800L1620 64.300L1646 63V153.600L1620 152L1560 150.900L1520 150L1440 148.300L1350 147L986 144.400Z"), [[986,66,144],[1300,69,146],[1520,68,149],[1646,64,153]]),
  wood(shape(`${through([[1660, 61.5], [1690, 61.2], [1720, 60], [1760, 57], [1800, 53.4], [1840, 48.9], [1880, 44.2], [1910, 39.8], [1930, 34.3], [1945, 23.2], [1955, 11.5], [1962, 7], [1968, 5.5], [1974, 5.7], [1980, 7.5], [1986, 12.5], [1992, 26], [1996, 39.5], [1998.3, 62], [1999.6, 110], [1997.6, 158], [1996, 168.4], [1992, 187.6], [1986, 204.2], [1980, 211.2], [1974, 214.2], [1968, 215.5], [1962, 214.9], [1955, 212.1], [1945, 201.2], [1930, 186.5], [1910, 180], [1880, 175.1], [1840, 169.6], [1800, 165.1], [1760, 161.5], [1720, 157.4], [1690, 156.2], [1660, 155.6]])}Z`), [[1660,62,155],[1760,58,161],[1880,45,175],[1930,35,186],[1950,19,205],[1963,9,213],[1970,8,212]]),
  shade("M1961 14Q1973 0 1979 12C1992 45 1994 159 1981 200Q1976 217 1963 211C1979 185 1981 48 1961 14Z", .38),
  line(through([[1958, 14.5], [1964, 30], [1969, 60], [1971, 110], [1969, 160], [1964, 190], [1958, 207.5]]), 0.7), // (the rim's lip)
  ferrule(212.5, 236.5, 67, 149, 3.5, [218.5, 230.5]),
  ferrule(353.5, 380.5, 62, 153.5, 3, [360, 374]),
  ferrule(963, 988.5, 65.8, 144, 0, [968.5, 983]),
  shade("M966.3 66Q969 74 969.7 86L969.2 99Q967.3 93 966.3 83Z M975 66Q978.5 77 977.5 91Q976 86 975 80Z M979 66Q982.1 74 981.4 83Q980 81 979 74Z M984.5 67L986.2 67.7V99Q984.8 95 984.4 88Z M965.1 128Q966 137 968 142L968.9 134Q969.5 141 968.2 143Q966 144 965.1 136Z M976 123Q975.4 137 978.8 141Q980.2 135 980.6 125Q981.5 142 978.8 143.5Q975.7 142.6 976 123Z", .38),
  ferrule(1643, 1669.5, 62, 155.5, -5.5, [1649.5, 1663]),
];

// ---- The upper joint ----
const upper = [
  // the register key: its cup from its edge (on its chimney), its lever going round to the back
  rounded([[471, 51.5], [480.5, 48.5], [512, 50.5, 4], [516.5, 55, 4], [516.5, 66.5], [511, 67.5], [484, 64.5], [479, 60.5], [471, 60.5]], 1.5),
  rect(446.5, 62, 469.5, 76, 2),
  rect(443.5, 51, 472, 64.5, 6),
  // Axles and pillars under the flat side-key levers. The long back touch
  // continues under the oval one and turns up to a cork stop at its tip.
  tube("M534 146H881", 4.3),
  cup(527, 144.2, 16, 10.3, -6),
  rect(566.5, 135.5, 578, 155, 4.5),
  shape("M884 142Q898 148 924 151L956 155Q966 157 977 163L1027 165Q1034 166 1029 169C1017 173 990 173 979 170L970 166Q959 162 948 161L914 155Q888 151 880 147Z", .57),
  shade("M980 166Q1003 170 1029 166Q1027 170 1009 170.5Q990 172 980 168Z", .34),
  shape("M1017.8 165L1017.1 157.6Q1021 155.5 1026.1 157.1L1025.8 165.6Z", .65),
  toned(cup(1021.7, 157, 5.1, 1.65, 3), .53),
  shape("M882 143Q894 148 913 151Q931 154 947 154.2L954 149V140H958V154.2Q958 157.5 963.8 159L961.5 163.1Q956.2 167.1 951.4 165.8Q950 162.8 943 160L918 156Q896 153 880 148Z", .74),
  cup(964.5, 164.8, 16, 6.9, -17),
  shade("M950 168Q964 165 978 158Q976 164 965 168Q953 172 950 169Z", .38),
  shape("M811 144Q827 144 842 147Q848 148 849 152Q850 155 862 156L916 158Q930 158 938 162V168L931 169L928 165L911 164L858 161Q845 161 843 155Q842 152 832 151L808 150Z", .74),
  shape("M926 165Q932 159 941 161Q946 164 942 171Q938 178 930 178Q923 177 923.5 171Z", .73),
  shade("M925 171Q925 177 932 176Q940 175 943 166Q943 174 936 177Q927 181 925 175Z", .36),
  shape("M535 147L628 146.8Q649 147 663 148.6L701 148.9Q716 149 725 153Q739 148 763 148.7Q789 147 807 153Q823 146 840 149.4Q848 150.4 851 154Q855 158 878 158.8L907 161.4Q911 162 911 166L911 172L903 173Q901 168 893 167.5L872 165.8Q853 164 844 158Q839 154 830 155Q819 155 811 161.5Q808 165 804.8 162.4Q790 153 770 154Q749 153.2 734 158.7Q726 163.4 723.5 160.7Q711 154 700 154L651 153L628 152L535 152Z", .78),
  shade("M655 150Q694 150 707 151Q719 152 725 156Q743 149 769 150.7Q794 149.8 807 157Q825 147 840 152Q823 151 809 160Q807 162 804 159Q789 151 769 152Q743 151 727 158Q725 160 720 156Q708 152 694 152Z M853 159Q870 162 905 163L909 165L909 169Q903 165 895 165L869 162.7Z", .33),
  shape("M898 169Q902 166 910 167Q917 168 916 175Q915 184 907 185Q899 185 897.5 178Q896 174 898 169Z", .74),
  shade("M898.8 174Q900 182 907 182Q915 181 915 172Q917 181 910 184Q901 187 898.8 178Z", .35),
  pivot(723.5, 145.7, 5.5, 136.4),
  pivot(807.5, 146.2, 5.8, 135.9),
  pivot(881.5, 147, 5.4, 137.8),
  tube("M895.5 139.5H948", 6.7),
  post([895.5, 139], 6, [896, 130.5]),
  post([947.5, 139], 6, [948.5, 131.5]),
  // the A key's cross axle and posts, the side G♯ key's hinge and posts
  tube("M647.500 91V125", 7),
  post([647.5, 88], 5.5),
  post([647.5, 128], 6),
  tube("M585 79.300L631 77.300", 8),
  post([579.5, 79.5], 6, [581, 88.5]),
  post([636, 77], 6, [636.5, 86.5]),
  // the A key: its cup, bar and touch (a peg at its end)
  padCup(589, 107, 16.5),
  shape("M583 107.600L604 103.700H649V110.500H604Z"),
  rect(692, 104, 701, 111, 1.5),
  loop([[648, 107], [653, 99], [662, 94], [672, 92], [682, 93.5], [690, 98], [694.5, 105], [694.5, 110], [690, 116.5], [682, 121], [672, 123], [662, 122], [653, 116]]),
  // the side G♯ key: its cup, the arm over the A key's bar, the touch
  padCup(625.5, 123.5, 14.5),
  bar([622.5, 76], [624, 129], 7, 0, 12),
  oval(617.4, 107.6, 3.8, 3.4),
  line("M615.2 107.9L619.4 106.9", .37),
  loop([[603, 71], [612, 68.5], [620, 63.5], [632, 59], [650, 53.5], [670, 50], [690, 48.5], [705, 49.5], [714, 53], [718.5, 58.5], [717, 63.5], [712, 66.5], [700, 67.5], [680, 66.5], [665, 64], [650, 61], [640, 61.5], [632, 64.5], [628, 69], [626.5, 74.5], [604, 75.5]], 0.45),
  shade("M654 109Q669 116 692 106Q686 118 675 120Q663 120 654 112Z M640 59Q678 48 704 52Q713 53 717 58Q698 54 682 55Z", .38),
  // The fork behind the main axle meets at a raised screw. Each sliver
  // rotates between its own pair of posts, leaving wood visible between them.
  shape("M771 53Q788 52 803 44Q817 51 839 51.8L840 55Q820 55 807 50L804 49Q792 55 772 56Z", .65),
  shape("M738 54V45Q741 41 745 45V54Z M800.7 55V44.2Q804 40.7 807.6 44.2L806.5 56Z", .63),
  cup(741.4, 44.4, 4.2, 1.9), cup(804.2, 44, 4, 1.8),
  tube("M727.5 58.2H898.5", 6.2),
  shade("M732 59H895V60.6H732Z", .32),
  tube("M751 71.2H790 M832 71.2H875", 5.3),
  post([727.5, 58.5], 6, [728, 69]),
  post([804, 59.5], 6),
  post([898.5, 58], 5.5, [898.5, 69]),
  post([751, 71], 5.5, [751, 80.5]),
  post([790, 71], 5.5, [790, 80.5]),
  post([832, 71], 5.5, [832, 80.5]),
  post([875, 71], 5.5, [875, 80.5]),
  // left 1's ring (its arm up to the rod), the sliver F key over its pad, left 2's ring, the sliver E♭ key, left 3's
  offsetRing("M722.5 83.7C731 83.7 736.5 79 736.8 70L737.1 55L741.5 50.3L746 54.2L746.2 101C746.2 118 735.2 125.3 722.5 125.3A20.8 20.8 0 0 1 722.5 83.7Z", 722.5, 104.5, 16.5),
  sliverCup(752.5, 121.5, 12),
  loop([[759.5, 62], [767, 62], [768, 80], [771, 90], [776, 100], [779.5, 110], [780, 118], [777, 125], [770, 129], [763, 128.5], [760, 124], [759.5, 100], [759.5, 80]], 0.4),
  fingerRing([812.5, 105], 20.8, 16.5, [813, 52.5], 9.5, 7, 6),
  sliverCup(843, 121.5, 11.5),
  loop([[843.5, 62], [850.5, 62], [852, 75], [855, 85], [860, 95], [865, 105], [868, 113], [868, 120], [865, 126], [859, 129.5], [855, 129.5], [851.5, 125], [850, 115], [849, 105], [847, 95], [845, 80]], 0.4),
  offsetRing("M907 82.5C896 82.5 890.7 78.5 890.7 71L890.8 53.8L886.6 50L882.4 54.2V98C882.4 114 891 124.5 907 124.5A21 21 0 1 0 907 82.5Z", 907, 103.5, 16.5),
  shade("M738 58L741 53Q742 69 740 82L735 86Q738 79 738 72Z M810 62L813 55L813 78Q812 81 807 83L810 78Z M883.5 58L886.4 52Q887 69 886 77L883.5 93Z", .29),
  shade("M761.4 82Q765 98 765 113Q772 115 778 113Q777 117 765.6 119L765 125Q762 125 762 118Z M847.6 81Q853 99 854 113Q861 116 866.5 113Q865 118 855 120L855 126Q852 124 852 115Z", .40),
  // the C♯ key's touch and arm; the button between the joints
  loop([[928, 49], [931, 42], [940, 39.5], [952, 40], [959, 43], [961.5, 50], [961, 60], [960, 70], [958.5, 80], [958, 90], [958.5, 100], [957, 108], [950, 115], [945, 122], [942, 130], [941.5, 138], [941.5, 143], [934.5, 143], [934, 138], [934, 130], [936, 122], [940, 115], [945, 108], [948, 100], [948, 92], [945, 83], [940, 76], [934, 70], [930, 65], [928, 58]], 0.4),
  shade("M930 58Q930 43 940 42Q953 39 960 46L960 52Q949 44 940 47Q934 48 930 58Z M932 62Q941 68 950 75Q956 81 956 91Q954 102 948 108Q956 92 947 80Q939 71 932 68Z", .36),
  shape("M956 105.5Q962 105 965 101.5L970 101V112H963Q960 110 956 111Z", .6),
  oval(973.5, 106.5, 9.5),
  shade("M965 106Q975 112 982 104Q981 114 973 115Q967 115 965 106Z", .30),
  line("M967.500 107H979.500", 0.6),
];

// ---- The lower joint ----
const LEVERS = [[1052, 21], [1056, 28], [1062, 33.5], [1072, 35.8], [1090, 36], [1170, 36], [1190, 36.3], [1200, 39.5], [1210, 46], [1221, 51.5], [1236, 54], [1252, 54], [1263, 52.5], [1273, 48], [1281, 42], [1290, 38], [1300, 35.8], [1320, 35.3], [1337, 37], [1347, 41], [1355, 47], [1364, 52], [1380, 54.5], [1420, 56], [1460, 58.5], [1493, 62.5]];
const lower = [
  // under the levers: the pillars they stand on, the small pad above right 1, the sliver key's hinge
  rect(1055, 53, 1062, 67, 1),
  oval(1027.8, 71.7, 10.5),
  shade("M1018.6 74Q1023.7 70.7 1026.5 70.9L1035.8 73.1L1032.8 76.1L1026.1 73.9L1021.2 77.1Z", .45),
  post([1089.5, 66], 5.5),
  tube("M1133 67.500L1178 63.500", 7),
  post([1127, 68], 6, [1128, 77.5]),
  post([1184.5, 62.5], 6, [1184.5, 71]),
  post([1206, 69.5], 6, [1206.5, 78.5]),
  // the G♯ key's cup, from its edge, its arm down to its hinge; the pegs and the see-saw by the bell
  rect(1294, 62, 1336, 75.5, 4),
  shape("M1288 66.500V58Q1288 50.500 1299 50.500H1328Q1339 50.500 1339 58V66.500Q1339 68.500 1337 68.500H1290Q1288 68.500 1288 66.500Z"),
  rect(1403.5, 62, 1416, 76, 4),
  tube("M1508 60.500H1570", 6.8),
  tube("M1534.500 59V67", 7),
  post([1533.5, 52.5], 6.5),
  post([1535, 73], 6.2, [1536, 82]),
  rect(1496.5, 52.5, 1506.5, 67, 3),
  cup(1587, 65, 26, 14.5, 4),
  line("M1563 66C1572 72.500 1596 76.500 1612 66.500", 0.5),
  // the two axles and their posts, the keys on them: the cups' arms, the long lever on the second
  tube("M1274 92H1453", 7),
  tube("M1313 107H1485", 7),
  post([1267.5, 92], 6, [1268.5, 100]),
  post([1345, 92], 6),
  post([1459.5, 92.5], 6, [1459.5, 101]),
  post([1491.5, 107.5], 6.3),
  [padCup(1398.5, 150, 25, 16.5), bar([1401, 86.5], [1399.5, 152], 7.5, 5, 34)],
  [padCup(1477.5, 150.5, 25.5, 18), bar([1480, 81], [1478.5, 153], 6.8, 0, 36)],
  [bar([1389.3, 99.5], [1388.5, 161], 7.5), oval(1388.5, 162, 4.6, 3)],
  [bar([1445, 58], [1445, 98], 8.5), oval(1444.5, 58.5, 4.6, 2.8)],
  bar([1312.5, 59], [1316, 97], 8, 5, 0),
  // the left pinky's: the E plate and its roller, the F♯ plate and its lever in front, the two extra levers'
  // teardrops and the long levers from them
  loop([[965.5, 47], [968, 41], [975, 37.5], [985, 35], [1000, 33], [1012, 32], [1022, 32], [1030, 33.5], [1045, 33.5], [1058, 33], [1058, 41], [1040, 41], [1020, 42], [1000, 46], [975.5, 50]], 0.4),
  roller([979, 43.5], [1014, 38], 7),
  shade("M979 42.8L1013 37.5L1012 40.3L980 45.4Z", .83),
  loop([[970, 46.5], [990, 45.5], [1010, 43.5], [1030, 41], [1045, 40.5], [1060, 41], [1100, 42], [1150, 42], [1180, 42.5], [1190, 44.5], [1193, 50], [1192, 60], [1186.5, 62], [1182, 58], [1181, 53], [1175, 52], [1150, 52], [1100, 52], [1060, 50.5], [1045, 51], [1030, 54], [1015, 58.5], [1000, 61.5], [985, 63], [972, 63], [968, 61], [965.5, 57], [966.5, 50]], 0.35),
  tube(through(LEVERS), 10.6),
  shape("M1039 27Q1047 25 1052 18L1056 17Q1056 24 1063 27Q1068 30 1086 30L1130 30.7V33.5L1080 33.3Q1061 33 1055 26Q1051 24 1047 29L1041 31Z", .64),
  line(through(LEVERS.slice(2).map(([x, y]) => [x, y - 1.9])), .60),
  loop([[1018, 25], [1024, 21], [1033, 19.5], [1044, 20], [1050, 22], [1047, 27.5], [1040, 30.5], [1033, 31], [1024, 29.5]], 0.5),
  loop([[1020, 12.5], [1026, 8.5], [1035, 6.5], [1045, 9], [1054.5, 18.5], [1050, 21], [1042, 19.5], [1035, 19], [1026, 17.5]], 0.5),
  shade("M1023 26Q1032 22 1047 22Q1043 28 1035 29Z M970 57Q991 55 1016 49Q1000 60 976 61Z", .36),
  // on the player's right, under the rod: the thumb rest's peg, a flat lever, an axle's end
  rect(1172.5, 141, 1181.5, 166.5, 2),
  shape("M1182 151H1240L1246 158L1245 164L1240 162.500L1230 160L1215 159L1205 160L1195 161.500L1182 162Z"),
  tube("M1245 163L1249 173.500", 6.5),
  // Front hinge and posts, the pad linked to right 2, the rings and the sliver B♭ key.
  tube("M1056 146.400H1223", 6),
  post([1050, 146], 5.5, [1051, 135.5]),
  post([1228.5, 148], 6, [1228.5, 136.5]),
  offsetRing("M1039.5 79.5C1051.4 79.5 1060.7 88.4 1061 100.5C1061 117 1065 130 1067 141L1067 150L1063.5 154L1060 151L1059 138Q1058 124 1042 122L1037 121.4A21 21 0 0 1 1039.5 79.5Z", 1039.5, 100.5, 16.5),
  padCup(1093.7, 88.5, 17.2),
  tube("M1099 81.500C1104 76.800 1114 76.500 1121.500 84", 4),
  oval(1096.8, 83.2, 4.6),
  bar([1095.5, 90], [1096.8, 154], 6.8, 18, 5),
  fingerRing([1133, 100.5], 21, 16.5, [1134.5, 158], 8.5, 7, 6),
  loop([[1150.5, 60], [1157.5, 60], [1158, 72], [1165, 78.5], [1175, 79], [1183, 80.5], [1187, 86], [1189, 100], [1187, 112], [1183, 122], [1178, 130], [1170, 135], [1160, 135.5], [1153, 134], [1151, 131], [1154, 125], [1158, 115], [1161, 105], [1163, 95], [1162, 84], [1158, 78], [1153, 72], [1151, 64]], 0.4),
  offsetRing("M1223 77.5A24 24 0 1 1 1223 125.5C1212 125 1209.7 131 1209.7 139V153L1205 158.5L1200.3 154L1199 108C1197 90 1207.7 77.5 1223 77.5Z", 1223, 101.5, 18),
  // the right pinky's: the hinge's post and G♯'s arm, the two plates, their rollers
  bar([1285.3, 83], [1285.3, 114], 7.5, 5, 0),
  post([1295.5, 104], 6),
  loop([[1284, 111.5], [1275, 113.5], [1265, 117], [1256, 122], [1248, 129], [1242, 138], [1239.5, 147], [1240, 155], [1243, 161], [1250, 165], [1260, 166.5], [1270, 165.5], [1277, 163.5], [1283, 150], [1289, 135], [1291, 126], [1290.5, 113]], 0.4),
  loop([[1304.5, 101], [1312, 101], [1312.5, 113], [1319, 119], [1324.5, 128], [1327, 138], [1326.5, 148], [1323, 158], [1317, 167], [1309, 174], [1300, 178], [1291, 178.5], [1284, 176], [1279, 171], [1277.5, 164], [1283, 150], [1289, 135], [1291.5, 128], [1298, 124], [1303, 116], [1304.5, 108]], 0.4),
  roller([1283, 132.5], [1272.5, 158], 8.4),
  roller([1296.5, 135.5], [1285.5, 160.5], 10),
  shade("M1279.9 131.9L1285.8 134L1275.3 158.7L1269.7 156.5ZM1293.5 134.2L1300.7 137.4L1289.3 161.4L1282.7 159.3Z", .83),
];

// From the back of the 457II-22. Its thumb chimney is fixed in a raised
// plateau. The curved register spoon turns on the longitudinal rod beside it.
const thumbView = {
  from: [676, 107], r: 48, at: [297, 418], zoom: 2,
  detail: {
    center: [58, 69], ry: 68,
    parts: flat([
      toned(shape("M37 -8H121V154H38Q34 75 37 -8Z"), .64),
      shade("M38 -8H46L44 153H38Z M81 -8H98L99 154H80Z", .24),
      tube("M39 -8L38 19 M37 28L38 59 M39 68L39 154", 4.2),
      ...post([35, 33], 4), ...post([37, 59], 4.1),
      shape("M29 70Q32 66 39 66L45 67V71H36Z", .65),
      toned(shape(oval(57, 105, 16.4, 18.4)[1], .60), .79),
    ]),
    touches: [
      { key: "register", text: "", at: [54, 62],
        d: "M27 21Q30 17 37 17Q45 18 51 26C59 37 66 56 66 71Q67 82 60 84Q52 86 48 78Q45 72 44 56C42 37 41 28 37 25Q34 23 28 24Z",
        bevel: "M38 20C49 25 61 54 61 73Q62 80 58 83Q65 83 65 73C64 53 53 27 43 22Z" },
      { key: "thumb", text: "", at: [56, 105], d: oval(56.3, 105, 9.9, 12.2)[1],
        opening: oval(56.3, 105, 6.7, 8.7)[1] },
    ],
  },
  notes: [
    { at: [297, 222], text: ["left thumb · back view"] },
    { at: [300, 584], text: ["thumb hole"], to: [56, 111] },
    { at: [304, 267], text: ["register key"], to: [51, 56] },
  ],
};

export default {
  head: [
    "The German-system clarinet, drawn (../art.ts): after Yamaha Corporation's photo of the YCL-457II-22 clarinet (Wikimedia Commons, CC BY-SA 4.0),",
    "and like it under CC BY-SA 4.0. Built from its measured parts by scripts/drawings/german-clarinet.mjs.",
  ],
  width: 2000,
  height: 220,
  scale: 0.5,
  box: [-235, -20, 462, 2020],
  marks: [
    { key: "a-key", text: "A", at: [673, 107], to: [5, 652] },
    { key: "g-sharp", text: "side G♯", at: [691, 58], to: [271, 650] },
    { key: "left1", n: 1, at: [722.5, 104.5], to: [230, 722] },
    { key: "left2", n: 2, at: [812.5, 105], to: [230, 812] },
    { key: "left3", n: 3, at: [907, 103.5], to: [230, 907] },
    { key: "sliver-f", text: "sliver F", at: [771, 113], to: [320, 767] },
    { key: "sliver-e-flat", text: "sliver E♭", at: [859.5, 114], to: [320, 857] },
    { key: "right1", n: 1, at: [1039.5, 100.5], to: [0, 1039] },
    { key: "right2", n: 2, at: [1133, 100.5], to: [0, 1133] },
    { key: "right3", n: 3, at: [1223, 101.5], to: [0, 1223] },
    { key: "sliver-b-flat", text: "sliver B♭", at: [1175, 110], to: [-100, 1178] },
    { key: "side1", text: "1", at: [906.5, 177], to: [-40, 895] },
    { key: "side2", text: "2", at: [934.5, 171], to: [-40, 933] },
    { key: "side3", text: "3", at: [964.5, 166], to: [-40, 971] },
    { key: "side4", text: "4", at: [1008, 167.3], to: [-40, 1009] },
  ],
  notes: [
    { at: [-40, 60], text: ["mouthpiece"], anchor: "end", to: [60, 136] },
    { at: [-40, 300], text: ["barrel"], anchor: "end", to: [300, 152.5] },
    { at: [-40, 450], text: ["upper joint"], anchor: "end", to: [450, 148.2] },
    { at: [250, 1626], text: ["lower joint"], anchor: "start", to: [1626, 64.1] },
    { at: [250, 1880], text: ["bell"], anchor: "start", to: [1880, 44.2] },
    { at: [-130, 952], text: ["side keys"] },
    { at: [345, 700], text: ["LEFT HAND"], hand: true },
    { at: [-120, 1100], text: ["RIGHT HAND"], hand: true },
  ],
  extra: {
    turned: true,
    insets: [
      thumbView,
      { from: [996, 35], r: 64, at: [330, 1090], zoom: 1.9, marks: [{ key: "left-c-sharp", text: "C♯", at: [947, 58], to: [300, 950] }, { key: "left-e", text: "E", at: [991, 40], to: [440, 980] }, { key: "left-f-sharp", text: "F♯", at: [1000, 54], to: [220, 1230] }, { key: "lever-g-sharp", text: "G♯ lever", at: [1037, 13], to: [390, 1245], minor: true }, { key: "lever-b-flat", text: "B♭ lever", at: [1034, 25.5], to: [300, 1280], minor: true }], notes: [{ at: [330, 1310], text: ["left pinky"] }] },
      { from: [1283, 145], r: 50, at: [-110, 1430], zoom: 2.2, marks: [{ key: "right-g-sharp", text: "G♯", at: [1256, 143], to: [-110, 1300] }, { key: "right-f", text: "F", at: [1310, 152], to: [-110, 1560] }], notes: [{ at: [-150, 1595], text: ["right pinky"] }] },
    ],
  },
  groups: [
    ["the body: the mouthpiece in its ligature, the barrel, the two joints, the bell, the rings", body],
    ["the upper joint's keys", upper],
    ["the lower joint's keys", lower],
  ],
};
