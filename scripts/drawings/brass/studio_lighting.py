# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy==2.3.5", "opencv-python-headless==5.1.0.95"]
# ///
"""Generate the shared neutral reflection environment for polished brass instruments."""

from pathlib import Path

import cv2
import numpy as np


def studio_panorama(width=256, height=128):
    azimuth = ((np.arange(width)[None, :] + 0.5) / width - 0.5) * 360
    elevation = (0.5 - (np.arange(height)[:, None] + 0.5) / height) * 180

    def panel(direction, tilt, spread_x, spread_y, exponent=2):
        offset_x = (azimuth - direction + 180) % 360 - 180
        offset_y = elevation - tilt
        return np.exp(-0.5 * ((offset_x / spread_x) ** exponent + (offset_y / spread_y) ** exponent))

    radiance = (0.14 + 0.09 * np.cos(np.deg2rad(azimuth + 30)) * np.cos(np.deg2rad(elevation))
                + 0.05 * np.sin(np.deg2rad(elevation)))
    for direction, tilt, spread_x, spread_y, intensity in [
        (28, 25, 11, 45, 1.30), (110, 8, 31, 53, 0.99), (-124, 28, 21, 48, 1.00),
        (-48, 4, 36, 65, 0.96), (76, 51, 60, 15, 0.80), (-135, -38, 40, 17, 0.60),
    ]:
        radiance += intensity * panel(direction, tilt, spread_x, spread_y)

    # Reflected dark cards give vertical tubing a readable edge in silver and gold.
    for card in [(73, -4, 4, 60), (-2, 4, 5, 45), (160, 10, 6, 42), (-85, -6, 5, 30)]:
        radiance *= 1 - 0.94 * panel(*card, exponent=4)

    for pole, level, spread in [(90, 1.28, 23), (-90, 0.24, 29)]:
        blend = np.exp(-0.5 * ((elevation - pole) / spread) ** 2)
        radiance = radiance * (1 - blend) + level * blend

    # Broad side lighting reaches inside the bell, with narrow highlights on the rim.
    radiance += 0.65 * panel(95, 0, 45, 36) + 0.39 * panel(-86, -10, 52, 30)
    for card in [(90, -1, 9, 24), (-90, -1, 9, 30), (10, -23, 84, 4.6), (162, -22, 65, 4.8)]:
        radiance *= 1 - 0.99 * panel(*card, exponent=6)
    radiance += 1.2 * panel(-25, 30, 7, 12) + 1.2 * panel(132, 45, 10, 15)
    return cv2.cvtColor(radiance.astype(np.float32), cv2.COLOR_GRAY2BGR)


if __name__ == "__main__":
    assets = Path(__file__).resolve().parents[3] / "public/reviews/instruments/assets"
    if not cv2.imwrite(str(assets / "brass-studio.hdr"), studio_panorama()):
        raise OSError("Could not write brass studio environment")
