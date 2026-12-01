# The drawings: how they're made

The "realistic" drawings (`src/notations/art/<id>.ts`) are drawn by hand over the makers' photos. This folder holds what's needed to redo or check one without starting over: the method, the tools, where the references are, and each drawing's description as a script (all but the flute's).

## What's here

- `lib.mjs`: what a drawing is built from (each helper's comment says what it takes).
  - Centre lines: `bent` (straight runs and round bends), `through` (a smooth curve through points), `crook` (the points of a U's bow), `run` (several lengths joined into one line), `turned` and `turnedPoints` (a path or points turned about a point), `aside` (a line beside another).
  - Tubes: `["tube", path, width]` for one width; `taper` and `taperOpen` for widths that change (`gauge` turns "this wide at this point" into the stops they take); `domed` for a tube whose end turns away from the viewer and is seen end on (a dome), with `both` for both ends; `between` for a tube given by its two edges, where the photo gives edges and not a centre line (a wide branch, a bend that comes forward).
  - Parts every valved brass has, each drawn one way: `ferrule`, `rings` (lines across a tube: a sleeve's end, a slide's stop), `stay` (a rod between two tubes on its flanges; `barrel` for the big horns' thick ones), `piston` (a valve: casing, caps, stem, button; `lid` for a flat lid on a knurled band, `slope` for valves that lean), `waterKey` (`size` for the photo's scale), `mouthpiece`, `flare` (a bell and its rim; `turn: -90` for a bell that stands up), and plain shapes (`rect`, `box`, `oval`, `line`).
  - Keywork (the saxophones): `cup` (a key's cup, an oval, turned if it's seen at a slant), `ring` (the same as a thin line: a bead, a boss), `pearl`, `roller` (a black bar with round ends), `rod` (a thin tube through points), `spike` (a key's flat arm, pointed where it lies on its cup), `loop` (a smooth closed outline through points: a touch, a guard), `rounded` (a closed outline of straight sides with round corners: a plate).
  - Keywork (the clarinets): `band` (a metal ring round the body, its ends bowed as the camera sees them), `post` (a rod's pillar: a ball, and its foot on the body where that shows), `bar` (a key's flat arm lying over what it crosses, pointed at either end), `ringKey` (a ring and its arm in one outline, and its hole), `padKey` (a cup and the arm lying across it).
- `<id>.mjs`: one drawing (the eight brass, the four saxophones, the piccolo, the three clarinets). Its header says how the instrument is built (the air's way through it, which plane each tube is in, what each small part is). Its body places each part from measurements of the photo, back to front.
- `build.mjs`: writes `src/notations/art/<id>.ts` from `<id>.mjs`. `node scripts/drawings/build.mjs` builds them all; `node scripts/drawings/build.mjs cornet` builds one. Every drawing's `.ts` file but the flute's is generated: change the `.mjs`, then build.
- `tools/`: for looking and measuring (below).

The flute's file is still edited directly (it was traced part by part, key by key); its notes, the piccolo's, the clarinets' and the saxophones' are at the end of this file. The piccolo's script keeps its own few helpers (`spoon`: a cup and its arm in one outline, `arm`, `blade`, `disc`), as do the clarinets' (`hidden`: a dashed outline, for what's behind the body).

## The method

1. **Understand the instrument before drawing.** Outlining a photo without knowing what each shape is gives a mess: tubes that end in mid-air, a slide drawn as a blob, parts missing. First work out the air's way from mouthpiece to bell, which tubes are in front of which, and what every small part is. Sources that settle it:
   - the maker's owner's manual: its "Nomenclature" page names every part on a picture (links below);
   - the same model in another finish (a lacquered one is far easier to read than a silver one);
   - the same or a close model from other sides: used-instrument listings have 10 to 20 photos each (`tools/reverb.py`);
   - a close model by the same maker: Yamaha's cornet and mellophone share one plan.
   Brands and versions differ in details (an older model may lack a ring or a hook): the photo the drawing is traced from decides.
2. **Put the photo in the drawing's pixels** (`tools/frame.mjs`), where the drawing's frame isn't the whole photo at its own size. Then every measurement is a coordinate of the drawing.
3. **Measure, don't eyeball.** `tools/runs.mjs` gives a tube's edges along a line of pixels to the pixel; `tools/crop.mjs` enlarges a part with a numbered grid. A tube's centre line and width at a few places are enough to draw it.
4. **Draw back to front**, in the order the instrument is built: what's farthest first, so what's in front hides it, as in the photo.
5. **Check over the photo** (`tools/overlay.mjs`, modes `over` and `side`), zoomed in area by area, then alone at the size the page shows it (the page itself, on the dev server). Fix and repeat. A first build is never right: expect four or five rounds an instrument.

### Drawing the parts so they join

- A tube drawn as a closed outline (`taper`, `between`) has a line across each end. Put each end under something: a ferrule, a ring that's there anyway, the part in front. Where a tube runs on into another, end it at a ring's line, or use the open kinds (`taperOpen`, `domed`).
- `bent()`: a corner's radius can't be more than the straight run before or after it, or the bend overshoots and leaves a tick. For an elbow that isn't a plain quarter turn, give `through()` the centre line's points.
- Paint order is the instrument's depth order. When two tubes cross, find which is in front from the other views, not from the photo's glare.
- Where three edges run within a few pixels of each other (a tube just showing beside a nearer one), the page draws one thick line. Tuck the farthest edge behind the nearer part (the euphonium's cone beside its 4th valve tubing).
- A part that stands a few pixels off a tube (a guard strip along a branch) is thinner than the outline at the page's size: leave it out, and say so in the header.
- A flange on the flank of a big tube is seen from its edge: half an oval against the tube's edge, the stay's rod running onto it.

### Reading a photo of polished metal

- Every tube shows a bright band, a dark line along its middle (the room's reflection) and another bright band. The dark line is not an edge, and not a second tube. Widths and the other views decide.
- White glare on a tube's edge reads as background: `runs.mjs` joins gaps of up to 3 pixels, a wider one splits a tube in two. A run that looks too narrow next to a gap is the same tube.
- A valve slide that points at the camera (every 2nd valve slide) is seen almost end on: its crook is a fat bend, its two legs short, slanting sleeves.
- The makers' photos are taken from a little behind the bell: the rim is a narrow ellipse and it's the flare's outside that shows; the flare's edges run into the rim's far side. `flare()` draws that.
- The valves lean in some photos (the camera is close): `piston({ slope })`.
- A tube's width in pixels gives the scale: a trumpet's valve slide tube is about 13 mm across.
- Widths also say which tube is which, and which carries on into which: on the euphonium the valve slides are 43 pixels across, the 4th valve's tubing 45, the main tuning slide's legs 60.
- A crop's grid labels are the picture's own coordinates. Read coordinates from the labels, never from where a thing is on the screen.
- On silver, `runs.mjs` splits a tube at its glare. `scan.mjs` shows the tube whole: shade, bright, a dark line, bright, shade.
- A strip of tube beside a tube in front is usually a wider tube, mostly hidden, not a thin one.
- Stripes and "ferrules" on a polished bell's flank are reflections of what stands beside it (the valve caps and buttons, at the same heights). A band with a dark line a few pixels inside a big tube's edge is the edge's own reflection, not another tube.
- A greyish band across a gold tube is a nickel-silver sleeve's end: a real part (two lines across the tube).
- Everything leans a little: measure a leg's middle at its top and at its bottom.
- A bend that looks wider than its tube comes towards the camera as it turns: draw it by its two edges (`between`).

### Bells that stand up

The tenor horn, baritone horn and euphonium are photographed from a little below the rim: the rim is a flat ellipse, the flare's two edges run up into its ends. `flare({ upper, lower, rim: { x, y, rx, ry }, meet, bead, turn: -90 })`: `rx` is the rim's short (up and down) radius, `ry` its long one; `upper` is the picture's left edge from the tail to the rim, `lower` the right edge; `meet` is `[y + (x where the left edge meets the rim - x), y + (x where the right edge meets it - x)]`. The whole cone that ends in the bell (the tube from its last ferrule, the bottom bow, the stack, the flare) is one outline. Where the edges reach the rim at its very ends (the euphonium), the far side's short lines aren't drawn.

### How big on the page

`scale` is drawing pixels to page pixels. The outline is 1.4 page pixels wide, so a tube needs to be 5 or 6 page pixels across to read as a tube. The upright horns have many tubes behind each other: they're drawn about 560 page pixels tall, like the saxophones (tenor horn 0.58, baritone horn 0.317, euphonium 0.312). `box` is the figure's frame in drawing pixels, labels included: a label needs about 5.3 page pixels a letter.

## Tools

All run from the repository's root. The photos they read are kept in `tmp/drawings/<id>/` (`tmp/` isn't committed): `photo.jpg` or `photo.png` as fetched, `art.png` in the drawing's pixels.

| Tool | What for |
| --- | --- |
| `python3 -I tools/fetch.py <id> "<File name on Commons>" <width>` | fetch a drawing's photo |
| `node tools/bbox.mjs <image>...` | where the instrument is in a picture |
| `node tools/artbox.mjs <id>...` | the box round a drawing's parts, in its pixels (with `bbox.mjs`, gives the scale and move that fit a photo to a drawing) |
| `node tools/frame.mjs <photo> <out.png> <width> <height> <scale> <dx> <dy>` | the photo in the drawing's pixels |
| `node tools/crop.mjs <image> <out.png> --crop x,y,w,h --px <width> --grid <n>` | a part of a picture, enlarged, with a numbered grid |
| `node tools/runs.mjs <image> h <x0> <x1> <y>...` (or `v <y0> <y1> <x>...`) `[--unit k]` | the runs of not-white pixels along lines, and the dark lines in them (`--unit`: the picture is k times the drawing's size) |
| `node tools/scan.mjs <image> h <y> <x0> <x1> [more y...]` (or `v <x> <y0> <y1>`) | the same line, a brightness digit per pixel (`.` is white ground); the last line is the ruler |
| `node tools/seg.mjs <image> <px per unit> [--ground lo,hi] [--bright n] [--dark n] (o\|s\|d)(v <x> <y0> <y1> \| h <y> <x0> <x1>)...` | along a line, in the drawing's units: where the instrument is (`o`), where it's silver (`s`), where it's dark (`d`). For a black instrument on a grey or haloed ground, where `runs.mjs` can't tell wood from shadow |
| `node tools/overlay.mjs <id> <out.png> --mode over\|draw\|photo\|side\|stack [--photo tmp/drawings/<id>/art.png] [--crop x,y,w,h] [--px n] [--grid n] [--tf a,b,c,d,e,f] [--art file]` | the drawing over, beside or without its photo (`stack`: the photo above the drawing, for an instrument lying down; `--tf`: the photo's matrix into the drawing's pixels, `x' = a·x + c·y + e`, `y' = b·x + d·y + f`, for a photo that was cropped, scaled or turned before it was traced; `--art`: another copy of the drawing's file, to compare an old one) |
| `node tools/sheet.mjs <out.png> --cols n --cell px <image>...` | several pictures on one numbered sheet |
| `node tools/pdfpage.mjs <file.pdf> <page> <out.png> [width height]` | a page of a manual as a picture |
| `node tools/shot.mjs <out.png> <path> [width] [height] [--full] [--dark] [--sel "css"] [--dsf n]` | a picture of the site's page from the dev server (`BASE`, by default `http://127.0.0.1:5174`): `"/instrument-basics/?instrument=bass-clarinet&view=instrument" 1440 1400 --sel figure --dsf 3` is a drawing as the page shows it, three times enlarged; `390 844` is a phone; `--dark` the dark theme |
| `python3 -I tools/reverb.py "<query>" [n]` | used-instrument listings for a model, and each one's photo addresses |
| `python3 -I tools/grab.py <name> <url>...` | download pictures into `refs/<name>/` under the folder it's run from |

(`tools/` here means `scripts/drawings/tools/`.) Downloaded pictures are someone else's files: each set in its own folder, Python run with `-I`, never from inside that folder. Requests carry only a generic query and the user agent `fingering-chart-drawing-check/1.0`.

## References

- Photos (Wikimedia Commons, CC BY-SA 4.0; `src/data/drawn.ts` lists each drawing's): "Yamaha Trumpet YTR-8335LA.tif", "Yamaha Piccolo trumpet YTR-9835.jpg", "Yamaha Cornet YCR-6330II.tif", "Yamaha Flugelhorn YFH-8310Z.tif", "Yamaha Mellophone YMP-204MS.tiff", "Yamaha Alto horn YAH-203.tif", "Yamaha Baritone horn YBH-301.tif", "Yamaha Euphonium YEP-621.tif", "Yamaha Flute YFL-482H.tif", "Yamaha Piccolo YPC-82.png", "Yamaha Clarinet YCL-CSGIII.tif", "Yamaha Clarinet YCL-457II-22 (8K).jpg", "Yamaha Bass Clarinet YCL-622II.jpg", "Yamaha Saxophone YSS-875 EX.jpg", "Yamaha Saxophone YAS-62.png", "Yamaha Saxophone YTS-62 (recrop).png", "Baritone Saxophone Amati.png".
- Yamaha's owner's manual for trumpet, cornet and flugelhorn (its pages 4 and 5 name every part): https://ca.yamaha.com/files/download/other_assets/8/326908/trumpet_en_om_b0.pdf. Kept in `tmp/drawings/manuals/`.
- Yamaha's owner's manual for alto horn, baritone, euphonium and tuba: https://ca.yamaha.com/files/download/other_assets/3/335943/altohorn_en_om_b0.pdf. Its page 4 names the parts of the alto (tenor) horn and the baritone (with the 4th piston of the YBH-621 in an inset), its page 5 the euphonium's. Kept in `tmp/drawings/manuals/`.
- The mellophone in lacquer, the same pose as the silver photo (much easier to read): the YMP-204M's product picture at altomusic.com. Kept as `tmp/drawings/mellophone-lacquer/photo.jpg`.
- Other sides of the saxophones, from used listings (`tools/reverb.py`): "Yamaha YSS-875EX soprano saxophone" (nine views: the palm keys and table from the side, the back with the thumb keys); "Yamaha YAS-62 alto saxophone" (sixteen views: the right hand's stack close up, the bell keys and their guard, the bow from below, the back). The tenor is the alto's plan a size up.
- Other sides of the piccolo, from used listings (`tools/reverb.py`): "Yamaha YPC-81 piccolo" and "Yamaha YPC-62 piccolo" (the body's front close up, where the rods are seen apart; the back, with the trill cups, the thumb keys and their hinge; the whole at a slant). For which pinky touch is which on a flute's B foot: the Woodwind Fingering Guide's flute page (wfg.woodwind.org) and Wikipedia's "Gizmo key".
- Other sides of the big horns, from used listings (`tools/reverb.py`): "YBH-301" for the baritone horn; "Yamaha YEP-621" for the euphonium (a silver YEP-621S with twelve photos: the whole front, the back of the valves with the arch of tubing behind them, the bottom bows and the water key, the 1st and 2nd slides, the 4th valve).
- Yamaha's owner's manual for the clarinets: https://usa.yamaha.com/files/download/other_assets/0/335910/clarinet_en_om_b0.pdf. Its page 5 names the parts (the bass clarinet's upper and lower neck and the "fastening screw" between them, its peg); its fingering chart (page 14 on) draws the YCL-622's own keys for its lowest notes: three right-thumb keys (low D, C♯, C), and the left pinky's low D lever. Kept as `tmp/drawings/manuals/yamaha-clarinet.pdf`.
- Other sides of the clarinets, from used listings (`tools/reverb.py`), kept in `tmp/drawings/refs/`: "Yamaha YCL-CSG clarinet" (`clarinet-csg`, `cl-views`, `cl-views2`: the back with the thumb ring and register key, the left side with the pinky levers and their pillars, the right side with the side keys); "Oehler clarinet" and "Yamaha YCL-457" (`clarinet-457`, `gc-views`: the German system's rollers and the left pinky's four touches from the side); "YCL-622II" and "YCL-621II" (`bc-622`, `bc-621`: both joints lying in the case, where the left pinky's levers and the side keys' levers overhang the joints' ends).
- Full-size originals, for measuring: `tmp/drawings/tenor-horn-big/` (942 by 1825), `tmp/drawings/baritone-horn-big/original.png` (2580 by 5080; `art2.png` is it in the drawing's pixels), `tmp/drawings/euphonium-big/original.png` (1062 by 1798).

## Each drawing's frame

The photo's pixels to the drawing's: `drawing = photo × scale + (dx, dy)`.

| Drawing | Photo | Drawing | scale, dx, dy |
| --- | --- | --- | --- |
| mellophone | 1280 × 731 | 1280 × 731 | 1, 0, 0 |
| trumpet | 1920 × 602 | 1400 × 439 | 0.7292, 0, 0 |
| cornet | 1920 × 1021 | 1420 × 744 | 0.7396, 0, −5.5 |
| flugelhorn | 1920 × 929 | 1400 × 677 | 0.72917, 0, 0 |
| piccolo trumpet | 2772 × 1519 | 1400 × 596 | 0.57236, −81.3, −182.8 |
| tenor horn | 500 × 969 (measured on the 942 × 1825 original, `--unit 1.884`) | 500 × 969 | 1, 0, 0 |
| baritone horn | 2580 × 5080 | 900 × 1772 | 0.34884, 0, 0 |
| euphonium | 1062 × 1798 | 1062 × 1798 | 1, 0, 0 |
| soprano sax | 960 × 4516 | 311 × 2000 | 0.4596, −70.8, −19.35 |
| alto sax | 960 × 2188 | 877 × 2000 | 0.91375, 0, 0 |
| tenor sax | 1280 × 2503 | 968 × 2000 | 0.8487, −67.8, −49.2 |
| baritone sax | 1280 × 2020 | 1068 × 2000 | 1.0198, −75.9, −38.95 |
| piccolo | 1599 × 236 | 3218 × 492 | 2.0025, 13, 10 |
| clarinet | 651 × 5786, laid down (`tmp/drawings/clarinet-big/rot.png`, 5786 × 651) | 2000 × 225 | 0.34566, 0, 0 |
| German clarinet | 981 × 5000, laid down and cropped from (138, 222) (`tmp/drawings/german-clarinet-big/rotc.png`, 4706 × 518) | 2000 × 220 | 0.425, 0, 0 |
| bass clarinet | 983 × 4021, laid down (`tmp/drawings/bass-clarinet-big/rot.png`, 4021 × 983) | 1963 × 480 | 0.48819, 0, 0 |

The flute and the clarinets stand in their photos and lie down in their drawings (`turned: true` stands them up again on the page). The clarinets are measured on photos already laid down (`sips -r 270`, the files above), so their overlays need only the scale: `overlay.mjs clarinet <out> --photo tmp/drawings/clarinet-big/rot.png --tf 0.34566,0,0,0.34566,0,0`, and the same with `0.425` and `0.48819` for the other two. The flute was traced from the upright photo; its matrix, for `overlay.mjs --tf`: `0,-0.504,0.4993,0,-16.96,230.2`.

## What each brass is (in short; each script's header has the whole of it)

- **Trumpet, cornet, flugelhorn, piccolo trumpet, mellophone**: lying down, bell to the right. Leadpipe, main tuning slide, valves 1 to 3 (the piccolo trumpet has four), bell tail and bell. The 2nd valve slide points at the camera. The mellophone's two prongs on the 1st valve slide are Yamaha's "1st valve slide hook".
- **Tenor horn**: standing. The leadpipe runs straight into the main tuning slide, in front of the 1st valve. From the 3rd valve on it's one cone: a small bow, up the right side, an arch behind the valves, down the left side, the bottom bow, the bell.
- **Baritone horn**: standing, three valves. Two tuning slides at the bottom; the valve slides hang in front of the casings.
- **Euphonium**: standing, three valves on top and a 4th at the side, lying slanted behind the 3rd valve slide, its button at the far left. The front bow at the bottom is the main tuning slide (out of the 4th valve, and the start of the cone); the bow right behind it is the 4th valve's slide; the arch behind the three valves and the S-bend between the 3rd slide's legs are the rest of the 4th valve's tubing. The cone's right side goes up behind the 1st valve slide and behind the bell's edge.


## The saxophones

Each script's header has the whole of it (`alto-sax.mjs` at most length; the tenor's and baritone's say what differs). In short:

- **What's what.** Down the front, the cups (the pads' holders), hinged on a rod at one side: their flat pointed arms come from that side (from the left on the left hand's stack, from the right on the right hand's). The pearls sit on the cups or on arms of their own. Out to the player's left (the picture's right) at the top, the three palm keys (E flat on top, D out furthest, F lowest); under the left hand, the pinky's table (G sharp on top, low B and low C sharp under it with a roller between, low B flat at the bottom across a long roller), and from it the rods down to the bell's keys. Down the player's right (the picture's left), the long rods to the side keys (E, C, B flat in a column), the high F sharp and the alternate F sharp; under the right hand, the pinky's E flat and low C touches with two rollers between. Behind, not seen: the thumb's octave key (and low A on the baritone), the thumb rest and hook: dashed.
- **The soprano** is a straight cone seen from the front; its low keys are on the right side, seen at a slant (tall narrow ovals). **The alto and tenor** are seen from the front and a little from the player's right: the bell is right of the body, its mouth an ellipse turned toward the viewer (fit an ellipse to the rim's measured points: the long axis leans about 30 to 40 degrees); the low B and B flat cups on the bell share one long guard with a diamond-shaped foot; low C's cup is on the bow under its own guard. **The baritone** has a loop at the top (the neck goes down into a first bow, the tube rises behind and comes over into the body: the wide part above the first big cup is the two tubes side by side) and four big keys on the bell, each under a round guard.
- **How much to draw.** The page shows these at 0.3: the outline is nearly 5 drawing pixels wide, so anything under 6 or 7 pixels across (a spring, a screw, a link arm, the thinnest rods) is one dark line or a blot. Drawn: exact silhouettes, every cup, pearl and touch, the rollers, the main rods, the guards. Left out, and said so in each header: posts and their feet, springs, screws, the small links between keys, the adjusting-screw bridge over the right hand's stack, the engraving.
- **A cup that can't be seen isn't drawn.** Where glare hides a cup's rim (the baritone's second right-hand cup), draw its arm and pearl only.
- **Order.** What's behind the body's edge first (E flat's cup, seen edge on), then the tube as one outline (body, bow and bell together; it jumps across the bell's mouth, and the rim, drawn later, covers the jump), the neck, the keywork from the back forward, the rim after the table (it stands in front of the table's corner), the bell's and bow's keys last.
- **Marks and lenses.** Each mark's `at` is the middle of its touch; the two lenses (`insets`) enlarge the palm keys and the table: keep every one of a lens's marks inside its circle (`from`, `r`).

## The flutes and clarinets

The flute is still edited directly; the piccolo and the three clarinets have scripts.

- **Flute**, first pass: one black spot removed (a reflection that had been drawn as a hole, at 1328 to 1356 by 89 to 103). That pass compared outlines only and missed the rest.
- **Flute**, second pass (measured): the foot joint redrawn. Its rod runs along the middle with five posts on it; the low B key has a second, thinner rod of its own along the far edge, ending in a small plate; each of the three cups hangs from the rod by an arm that clamps the rod and ends in a spike on the cup. The right pinky's touches, from the body outward: the E flat lever (a big spatula, joined to the rod), then two rollers one above the other and a plain plate. Which is which: low C sharp is the plain plate nearest the player, low C the roller in the middle, low B the roller nearest the rod, and the gizmo is a nub on the low B key's arm past its roller (the labels had C sharp and B the wrong way round). On the body: the two rods end in posts with balls; the lip plate is 207 to 398 wide; the trill cups' arms clamp their rod; the trill keys' labels point at their touches, not their hinges.
- **Piccolo**: redrawn from measurements (`piccolo.mjs`; its header says what every part is). The old drawing had the body and head right but its keys only roughly placed (the first cup 19 pixels off), two rods where there are more, and nothing under the right hand's arms. What the photo has, from the body outward: two thin trill rods, the thumb keys' hinge tube under the left hand, the two long rods (one right under the other), and a third, shorter rod further out under the right hand (the B flat linkage: the long arm of the cup beside the G key, the side lever's blade and the first finger's arm hang on it). Three of the six fingers press a touch, a disc lying over two cups ("wings"), not a cup of their own.
- Two things the piccolo taught. A fat rod with a dark line down its middle may be two rods, one hiding the other's edge: every polished cylinder in these photos has a dark band along it, so look at another view before deciding (the listings' close up shows the two rods apart; and the posts they start from differ). And what is behind the body can be placed from a back view: scale it between two parts seen in both (here the first post and the last), then check a third (the trill cups' arms).
- The thumb keys behind the piccolo are dashed where the back view puts them along the body (B flat in the gap after the first finger's cup, B behind the second finger's keys); how far round the body they reach is an estimate.
- **The clarinets** (`clarinet.mjs`, `german-clarinet.mjs`, `bass-clarinet.mjs`): redrawn from measurements, each script's header saying what every part is. The first drawings were outlines traced key by key: the keys were there, but as shapes with nothing between them (no rods, posts or arms), and several were not what they were labelled as.
- **In a turned drawing**, everything in the script is in the lying drawing's pixels (x along the instrument from the mouthpiece, small y the player's left) except where a label goes: a mark's `to`, a note's `at`, an inset's `at` and the `box` are on the standing page, where a point `[x, y]` of the drawing is `[height − y, x]`. An inset shows `r × zoom` round `from`: keep its marks inside.
- **What a clarinet is made of, for drawing it.** Rings and plates on arms from a rod along one edge of the joint (`ringKey`); pad cups on arms from the same rods (`padKey`, or an oval and a `bar`); the rods end in ball posts (`post`); a touch is a spoon or a bar at the other end of its key from the cup. Draw the rod first, then what's soldered to it. A key whose touch and cup are far apart (the side keys, the left pinky's levers, a bass clarinet's low notes) is a long lever: follow it in the photo from the touch to where it ends before naming it.
- **The B♭ (Boehm) clarinet.** The left pinky's F touch stands up beside the C♯ key; E's and F♯'s are long see-saws side by side, E's nearer the body; this model (YCL-CSGIII) has an E♭ lever as well, the topmost (not every clarinet has one: the drawing says so). The thumb's ring and the register key are behind (dashed), placed from a back view.
- **The German clarinet** differs where its header says: rings on a rod along the player's left of the upper joint; two sliver keys on the left hand and one on the right; the left pinky has its C♯ key, two plates with rollers (E and F♯: which is which follows the first drawing's labels, not checked again) and two teardrop levers beyond them (G♯ and B♭); the right pinky's two keys have rollers.
- **The bass clarinet** is photographed from the front, turned a little toward the player's left, its neck and bell turned flat. So the thumbs' keys and the left pinky's outward levers show over the body's top edge, and the side keys' levers hang below it, seen from underneath. Things that were wrong or easy to get wrong: the thing hanging under the neck's first sleeve is the wing screw that clamps the neck's two pieces, not a key (the neck's vent key is inside the U, by the body); a cup at the end of an arm, on the body's left by left 3, looks like a touch and isn't (the old drawing's C♯ label was on it: the C♯ key's touch is the spoon lying on the body, its arm hooking round to the rod on the right edge); the flat bar between F♯ and E is F's lever, F's touch standing on a thin neck at its end; the low D lever is short and ends at the right thumb's keys. The left pinky's and the thumb's keys are named after the YCL-622's own chart in Yamaha's manual.
- **Levers that run side by side** (the bass clarinet's, from the left pinky and from the right pinky): draw them as bands lying edge to edge, each tube's core one outline (2.8 drawing pixels at scale 0.5) from the next, so neighbours share a single line. Two edges 1 or 2 pixels apart print as one fat line, and a jog of a few pixels in every band at once reads as wobble: measure the bands at two places (`seg.mjs ... sv`), and make any step one long gentle curve. A spoon's neck that sweeps into its lever is a tube started just inside the spoon and painted after it (its core opens the spoon's outline). Check the result as the page shows it, the photo stood up beside it, not only as an overlay: an overlay can sit on the photo and still read badly.
- **Not settled from the photo**: which of the four bullet-shaped ends that show over the bass clarinet's body by the right thumb is which key. The manual has three thumb keys (D, C♯, C); the drawing names the second, third and fourth, as it did. A back view of a YCL-622II would settle it (the listings found show none).
- **Sizes of one model share a drawing**: the E♭ and A clarinets are drawn as the B♭ (`options.drawnAs` says so on the page, as it does for the C trumpet), in both systems.
- A black body on a grey or haloed ground: `seg.mjs --dark 140` finds the wood's edge where the plain "not white" measure includes the halo; average the two.
- A dark or bright stripe along polished wood or metal is a reflection. Before drawing a line, find the part it would be in another view.
