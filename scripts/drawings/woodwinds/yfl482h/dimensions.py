"""Station survey and reference dimensions in millimetres."""

import numpy as np
from surfaces import Opening, at, normal


def station(px):
    """Axial location on the 2,790-unit Yamaha front plate, scaled by the body diameter."""
    return (px - 1393.0) / 3.90


# Cups aligned along the front. The separate left-index touch drives the
# small C-sharp tone hole upstream. The normally closed G-sharp is behind.
BODY_KEYS = [
    ("High C-sharp", 1223, 6.28, "point", 19, True),
    ("B-flat", 1421, 9.18, "point", 22, True),
    ("A", 1506, 9.18, "ring", 22, True),
    ("G", 1593, 9.18, "ring", 22, True),
    ("Linked G-sharp", 1687, 9.18, "point", 22, True),
    ("F-sharp", 1780, 9.18, "point", 22, True),
    ("F", 1883, 9.18, "ring", 22, True),
    ("E", 1991, 9.18, "ring", 22, True),
    ("D", 2104, 9.18, "ring", 22, True),
]
# The five axial aperture widths in the 482H studio photo are about 60
# pixels at 7.8 px/mm. Yamaha specifies a 7.6 mm universal ring-key plug.
# The separate felt pad has an 8.9 mm cutout around its metal retainer.
RING_APERTURE_MM = 7.6
RING_PAD_HOLE_MM = 8.9

# Clear inside diameters at the rolled lip. Wolfe & Smith, JASA 114, Table I
# (measured modern Boehm flute); the fourth foot vent follows the graduated
# B-foot measurements in Rindel, BNAM 2021, Table 1. Yamaha publishes no
# individual YFL-482H vent tolerances. Cup diameters are independently surveyed.
VENT_MM = {
    "D-sharp trill": 8.0,
    "D trill": 7.7,
    "High C-sharp": 7.0,
    "Thumb B": 13.2,
    "B-flat": 13.2,
    "A": 13.2,
    "G": 13.2,
    "Linked G-sharp": 13.3,
    "Closed G-sharp": 13.3,
    "F-sharp": 14.2,
    "F": 14.2,
    "E": 14.2,
    "D": 14.2,
    "Foot E-flat": 15.5,
    "Foot C-sharp": 15.5,
    "Foot C": 15.5,
    "Foot B": 15.0,
}
FOOT_KEYS = [
    ("Foot E-flat", 2217, 9.70, "point", 67, False),
    ("Foot C-sharp", 2346, 9.85, "point", -49, True),
    ("Foot C", 2478, 9.85, "point", -49, True),
    ("Foot B", 2618, 9.85, "point", -49, True),
]
TRILL = (-16.55, 1.65)
G_SHARP = (-10.9, 3.8)
MAIN = (-12.72, 7.45)
# Station, reach from the hinge and soldered heel of each regulating arm.
CLUTCHES = [
    (1461, 5.55, 1441),
    (1868, 4.1, 1910),
    (1972, 4.6, 2013),
    (2070, 6.7, 2053),
]
FOOT = (4.25, 18.20)
TRILL_VENTS = [("D-sharp trill", 1074), ("D trill", 1133)]
TRILL_ANGLE = -116
EMBOUCHURE = Opening(station(302), 18, 7.13, 6.13, 11.82, 2.5)


THUMB_AXIS = normal(-137 + 90)
THUMB_TOUCH_HEIGHT = 18.9
THUMB_BB_CONTACT = at(station(1343), -137, THUMB_TOUCH_HEIGHT - 0.86, -0.95)
THUMB_ORIGIN = np.array([station(1468), -15.68, -1.90]) - 11.42 * THUMB_AXIS
