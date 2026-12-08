import type { ModelViewerElement } from "@google/model-viewer";

// Compare the models' rendered RGBA pixels, excluding labels, DOM overlays and page chrome.
export async function comparePixels(viewers: ModelViewerElement[]) {
  const frames: ImageData[] = [];
  for (const viewer of viewers) {
    const blob = await viewer.toBlob();
    const image = await createImageBitmap(blob);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext("2d", {willReadFrequently:true})!;
      ctx.drawImage(image, 0, 0);
      frames.push(ctx.getImageData(0,0,canvas.width,canvas.height));
    } finally { image.close(); }
  }
  const [a,b] = frames;
  if (a.width !== b.width || a.height !== b.height) throw Error("The canvases have different resolutions. Resize the window and compare again.");
  let changed = 0, peak = 0, coverage = 0, alphaChanged = 0, visiblePeak = 0, overOne = 0;
  for (let i=0; i<a.data.length; i+=4) {
    if (a.data[i+3]) coverage++;
    let difference = 0;
    for (let c=0; c<4; c++) difference = Math.max(difference, Math.abs(a.data[i+c]-b.data[i+c]));
    if (difference) {
      changed++; peak = Math.max(peak,difference);
      const alphaA = a.data[i+3] / 255, alphaB = b.data[i+3] / 255;
      if (alphaA !== alphaB) alphaChanged++;
      // A tiny colour change at a transparent edge can look large in straight RGBA.
      // Compare on both black and white to bound the change on any solid backdrop.
      let visible = 0;
      for (let c=0; c<3; c++) {
        const dark = a.data[i+c]*alphaA - b.data[i+c]*alphaB;
        visible = Math.max(visible, Math.abs(dark), Math.abs(dark + 255*(alphaB-alphaA)));
      }
      visiblePeak = Math.max(visiblePeak, visible);
      if (visible > 1.000001) overOne++;
    }
  }
  if (!coverage) throw Error("The model is outside the frame. Choose a camera view and compare again.");
  return {changed, peak, alphaChanged, visiblePeak, overOne, coverage, width:a.width, height:a.height};
}
