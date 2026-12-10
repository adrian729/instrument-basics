// A flute's harmonics, as measured: the level of each of the first twelve on every note from C4 to F7, played at
// five loudnesses from very soft to loud. From the Philharmonia Orchestra's sound samples (760 plainly played
// notes, each loudness of each note three times or so; the median of the takes). One character is one level, in
// decibels under the whole note's: 0 to 9, then A to Z (10 to 35), then a to z (36 to 61, or weaker). A row is a
// note: five loudnesses, twelve harmonics each. What it shows, and no formula does: the lowest notes played
// softly are all but a pure tone, at a medium breath their first five harmonics are as strong as one another
// (and nothing much above 1.6 kHz), played loudly the fundamental is the weakest of the five; from C5 up the
// fundamental leads; from E♭6 up there is little else.
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const FIRST = 60, LOUDNESSES = 5;
export const HARMONICS = 12;
const NOTES = `
0NRWOhgtpsww25MOFReeedkk457EIOSZTbfm77A67QORNSdhAA8B3IQYNNVa
0UOXMhorkntv19IHBUZWdZhk5968BKRSTWbb9E557TVSOTbgED465LRRTWYd
0QMSPeppuyzz28S9Iaaadfmk557AEHSXiebh8684GWbUfggmCA64AKTSYccf
0KOOTimpotyz35O9BabUXcis82CDBMUVRcdpA485DYWTNcflG8849OVMKacq
0QVOYivnuxyz1CRCScakjmup35DFEVPZbbfm6676IMPOWcjj9894FSNQXYbg
0QUKXqsrwzzz1CI9NXlbgmqt25GAIXYVZcoq66C4HLaTWldk99D2LeULWbkl
0OMNkormvzzz1CEDeUZoiswu26ACQNUYgrnu6469LMUZbmhoA574KMURTsin
0JORbrqzzzzz1ABCVfUhmtss36BALbdbditn664CKYYallnq6847RWRWbdij
0POMpguqzzzz1N9LYedkptwx2AD8RbZYlhto464FUOQZdhms6757POKUfijl
0SKWlmszzzzz0IFKbYkqzzzz18DDKXfemxtu456IMMfflmqz575IOJafgklv
0PLblpzzzzzz0IJSZapzyyzz1AGGWfbpuwry1A8PJTZiljzw3K3QLORakhuu
0RJcgmxxzzzz0QCViaqssszw0JEJZdipztyy1L7UOQojhtzo3E4PNPUagijl
0gFThruyzzzz0UESZevpszzz1K9OZdroowzu1I9QKdkfkwun2A6HHKWZbkpj
0KEYciyywzzz0JEfcfqrtzzz1DAOZXqosxxu278PKVefmqpz33CKQNdeelhp
19Gbekprqzww17DbYckkvwtz288XZclmpxpxA0QOcdglzrxzC1CJTRZahlkr
19Ihekqouuyy26GUcsrqytyz16GQYlqrztvz43LIcdjuqqzw33KHSaignrqw
349OWnnpzuzz16SWZfkqtryv18KUXfmowuzy17ISTigynyuz19GYVlfkxuoz
16egihixnxzy33RXZgjoutzx16MQYeiulzwz18LNXomlrrxw25CWQiagqkso
16YZnnnwpxzy24LWggpqvuzz19NRgpqjyszz0CDTUijmouxy17OaXfhnpuuz
18MXgmpsxuzz17QVhfrmywzz0CTTceofyqzz19NXZctjxwzz24OPgdhlpwvy
16Pbljumypxv34MRWdjtpszu27BZdYeeguus18GNUVbmkpok24LPcXsfwqws
09Zjpmtvvyyx19Ibdroqztzz0BPSjhbqtpzu25KTbgblrpup25JTcaejpxwq
0ETinroyxrus0GMVbentwtvv34BUUcZdovts0FJccqnywzwx0CIWSbbsnruk
0FQljoporskw0IKfjhorzvux0EHVWXbotqqq378PLUekfikf1AEZRjdjtoiv
25KWbgyomknp1BKXYhispmuv19KcdTjmxksz0ANXdYdmploz0SOhXiooxtuz
0MKcjkpmomwz0OXidqrzzxzz0IYonlsryxzz0GOagmnpnswz0MTdgmozzuyz
0afktzyzyzzz0efmlvyzzzzz0ecinuuzzzzz0cYepsqzzzzz0MTcYroytwzz
0Vhkrzzzzzzz0Sarsvyzzzzz0Tclptyzzzzz0Vefmrzyyzzz0VWfbvpuvzzz
0Tcnrxxxzzzz0UZqozzzzzzz0Ublmvyxzzzz0Vcgkmwszzzz0NXhkrusszzz
0Xhzzzzzzzzz0Zajvzzzzzzz0UZlqxwzzzzz0OYnkrsxzzzz0Oakhonqzzzz
0emrzzzzzzzz0ccmtzwyzzzz0Zikozwyzzzz0NPXdllkzzzz0YSXWnekyzzz
0Winxzuzzzzz0Samowqzzzzz0Rdeyzzzzzzz0MUXrsuzzzzz0KUZkonzzzzz
0abowzzzzzzz0Tjhlotzzzzz0dejpstzzzzz0mamuxuzzzzz0LUdiikuzzzz
0agozzzzzzzz0UXilorzzzzz0QXekkqzzzzz0MWZjgqzzzzz0MTffhizzzzz
0LNemgqzzzzz0KOdkjzzzzzz0KTakhyzzzzz0KYXkexzzzzz0Tbhlmzzzzzz
0Uctppzzzzzz0OSkkxxzzzzz0RWeouyzzzzz0UaYsqzzzzzz0YUgqpuzzzzz
0WYneuzzzzzz0QXqlqzzzzzz0JRhflzzzzzz0CMYYgzzzzzz0LQgYkzzzzzz
0Rdngwzzzzzz0MWontzzzzzz0Makiuzzzzzz0Negdwzzzzzz0Nbfqyzzzzzz
0Rdngwzzzzzz0LSagzzzzzzz0MWfozzzzzzz0NZkwxzzzzzz1AGFHWzzzzzz
0Rdngwzzzzzz0Ibavzzzzzzz0Rdeyzzzzzzz0NZkwxzzzzzz0Jbcozzzzzzz
0Rdngwzzzzzz18Rauzzzzzzz0Rdeyzzzzzzz0NZkwxzzzzzz0BMeozzzzzzz
0Rdngwzzzzzz18Rauzzzzzzz0Rdeyzzzzzzz0NZkwxzzzzzz0Odgyzzzzzzz`.trim().split("\n");

// The harmonics' amplitudes for a note (a MIDI number, as the concert flute plays it) and a breath (0 to 1),
// their powers adding up to 1. Between two measured loudnesses, between their decibels.
export function fluteHarmonics(note: number, breath: number): number[] {
  const row = NOTES[Math.min(NOTES.length - 1, Math.max(0, Math.round(note) - FIRST))];
  const at = Math.min(1, Math.max(0, breath)) * (LOUDNESSES - 1), soft = Math.min(LOUDNESSES - 2, Math.floor(at)), part = at - soft;
  const dB = (loudness: number, harmonic: number) => -DIGITS.indexOf(row[loudness * HARMONICS + harmonic]);
  const levels = Array.from({ length: HARMONICS }, (_, i) => 10 ** ((dB(soft, i) * (1 - part) + dB(soft + 1, i) * part) / 20));
  const whole = Math.sqrt(levels.reduce((sum, level) => sum + level * level, 0));
  return levels.map((level) => level / whole);
}
