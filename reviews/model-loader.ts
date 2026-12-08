import { ModelViewerElement } from "@google/model-viewer";

// Configure the locally shipped decoder before assigning a compressed model to any viewer.
ModelViewerElement.meshoptDecoderLocation = new URL("./meshopt-decoder.js", document.baseURI).href;
export { ModelViewerElement };
