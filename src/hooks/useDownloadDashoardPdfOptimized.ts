import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const POINT_PER_PX = 0.75; // PDF point-to-pixel ratio (1 pt = 0.75 px)
export const MAX_PDF_DIMENSION_POINTS = 14_400; // Maximum PDF dimension in points
export const SCALE = 7; // Scaling factor for high-resolution canvas rendering

// Canvas safety constraints
export const MAX_CANVAS_DIMENSION = 16_000; // Maximum width or height supported in most browsers
export const MAX_CANVAS_AREA_PIXELS = 64_000_000; // Safe max area: works across all modern and legacy browsers

export const HTML2CANVAS_IGNORE_ATTRIBUTE = "data-html2canvas-ignore";

export type DownloadPdfHandler = (pdfName: string) => Promise<void>;

interface UseDownloadDashboardPdfOptimizedResult {
  handleDownloadPdf: DownloadPdfHandler;
}

export const useDownloadDashboardPdfOptimized =
  (): UseDownloadDashboardPdfOptimizedResult => {
    const handleDownloadPdf = async (pdfName: string): Promise<void> => {
      const element = document.getElementById("dashboard-root");

      if (!element) return;
      try {
        await generatePdfFromElement({
          element,
          pdfName,
        });
      } catch (error) {
        console.error("Failed to generate PDF:", error);
      }
    };

    return {
      handleDownloadPdf,
    };
  };

/**
 * Calculates the maximum chunk height that can be safely used when rendering a tall HTML element to canvas.
 *
 * Canvas elements have size limits in browsers. If those limits are exceeded, the canvas may not render correctly.
 * This function keeps things safe by staying within reasonable max limits for width × height and overall pixel area.
 *
 * Limits used here:
 * - Max canvas area: 64,000,000 pixels (works in all major browsers, including IE11)
 * - Max canvas dimension (width or height): 16,000 pixels
 *
 * It scales the element width based on the configured SCALE, then figures out the largest chunk height
 * that doesn't exceed either limit. This height can then be used to split tall content into multiple canvases.
 */
export const getCanvasChunkHeightFromElement = (
  element: HTMLElement,
): number => {
  if (isElementWithinCanvasLimits(element)) return element.scrollHeight;

  const scaledWidth = element.offsetWidth * SCALE;
  const scaledHeight = element.scrollHeight * SCALE;

  const elementPixelCount = scaledWidth * scaledHeight;

  const chunkCount = Math.ceil(elementPixelCount / MAX_CANVAS_AREA_PIXELS);
  const chunkHeight = Math.ceil(element.scrollHeight / chunkCount);

  const maxHeightLimit = Math.floor(MAX_CANVAS_DIMENSION / SCALE);

  return Math.min(chunkHeight, maxHeightLimit);
};

/**
 * Determines whether a given HTML element can be safely rendered to a single canvas,
 * based on its scaled dimensions and the maximum canvas constraints supported by browsers.
 */
export const isElementWithinCanvasLimits = (element: HTMLElement): boolean => {
  const scaledWidth = element.offsetWidth * SCALE;
  const scaledHeight = element.scrollHeight * SCALE;

  const elementPixelCount = scaledWidth * scaledHeight;

  return elementPixelCount <= MAX_CANVAS_AREA_PIXELS;
};

/**
 * Captures a tall HTML element by rendering it in vertical chunks,
 * ensuring each canvas stays within browser-safe size limits.
 *
 * This is useful for generating high-resolution screenshots or PDFs
 * from long content like webpages or scrollable containers.
 */
const getCanvasChunksFromElement = async (
  element: HTMLElement,
): Promise<Array<HTMLCanvasElement>> => {
  const totalHeight = element.scrollHeight;
  const width = element.offsetWidth;

  const isWithinCanvasLimits = isElementWithinCanvasLimits(element);

  const chunkHeight = getCanvasChunkHeightFromElement(element);

  const chunks: Array<HTMLCanvasElement> = [];
  let offsetY = 0;

  while (offsetY < totalHeight) {
    const remainingHeight = totalHeight - offsetY;
    const currentChunkHeight = Math.min(remainingHeight, chunkHeight);

    const canvas = await html2canvas(element, {
      scale: SCALE,
      useCORS: true,
      logging: true,
      backgroundColor: "#000",
      ...(!isWithinCanvasLimits
        ? {
            width,
            height: currentChunkHeight,
            y: offsetY,
          }
        : {}),
    });

    chunks.push(canvas);
    offsetY += currentChunkHeight;
  }

  return chunks;
};

type GetPdfDimensionsInput = {
  widthInPixels: number;
  heightInPixels: number;
};

type GetPdfDimensionsOutput = {
  widthInPoints: number;
  heightInPoints: number;
  dimensionScaleFactor: number;
};

/**
 * Converts pixel dimensions to PDF point dimensions,
 * ensuring they don't exceed jsPDF's max allowed size.
 */
export const getPdfDimensions = ({
  widthInPixels,
  heightInPixels,
}: GetPdfDimensionsInput): GetPdfDimensionsOutput => {
  const rawWidthInPoints = widthInPixels * POINT_PER_PX;
  const rawHeightInPoints = heightInPixels * POINT_PER_PX;

  const isDimensionScalingRequired =
    rawWidthInPoints > MAX_PDF_DIMENSION_POINTS ||
    rawHeightInPoints > MAX_PDF_DIMENSION_POINTS;

  if (!isDimensionScalingRequired) {
    return {
      widthInPoints: rawWidthInPoints,
      heightInPoints: rawHeightInPoints,
      dimensionScaleFactor: 1,
    };
  }

  const widthScale = MAX_PDF_DIMENSION_POINTS / rawWidthInPoints;
  const heightScale = MAX_PDF_DIMENSION_POINTS / rawHeightInPoints;
  const dimensionScaleFactor = Math.min(widthScale, heightScale);

  const widthInPoints = Math.min(
    rawWidthInPoints * dimensionScaleFactor,
    MAX_PDF_DIMENSION_POINTS,
  );
  const heightInPoints = Math.min(
    rawHeightInPoints * dimensionScaleFactor,
    MAX_PDF_DIMENSION_POINTS,
  );

  return {
    widthInPoints,
    heightInPoints,
    dimensionScaleFactor,
  };
};

type GeneratePdfFromCanvasChunksInput = {
  canvasChunks: Array<HTMLCanvasElement>;
  pdfName: string;
};

/**
 * Generates and saves a PDF from a list of canvas chunks.
 */
const generatePdfFromCanvasChunks = ({
  canvasChunks,
  pdfName,
}: GeneratePdfFromCanvasChunksInput): void => {
  if (!canvasChunks.length) return;

  const totalPixelWidth = Math.max(...canvasChunks.map(canvas => canvas.width));

  const totalPixelHeight = canvasChunks.reduce(
    (sum, canvas) => sum + canvas.height,
    0,
  );

  const { widthInPoints, heightInPoints, dimensionScaleFactor } =
    getPdfDimensions({
      heightInPixels: totalPixelHeight,
      widthInPixels: totalPixelWidth,
    });

  const pdf = new jsPDF({
    orientation: widthInPoints > heightInPoints ? "landscape" : "portrait",
    unit: "pt",
    format: [widthInPoints, heightInPoints],
  });

  let currentY = 0;

  const scaleFactor = POINT_PER_PX * dimensionScaleFactor;

  for (const canvas of canvasChunks) {
    const imageGeneratedFromCanvas = canvas.toDataURL("image/jpeg");
    const scaledHeight = canvas.height * scaleFactor;

    pdf.addImage(
      imageGeneratedFromCanvas,
      "JPEG",
      0,
      currentY,
      widthInPoints,
      scaledHeight,
    );
    currentY += scaledHeight;
  }

  pdf.save(`${pdfName}.pdf`);
};

type GeneratePdfFromElementInput = {
  element: HTMLElement;
  pdfName: string;
};

const generatePdfFromElement = async ({
  element,
  pdfName,
}: GeneratePdfFromElementInput): Promise<void> => {
  const canvas = await getCanvasChunksFromElement(element);

  generatePdfFromCanvasChunks({
    canvasChunks: canvas,
    pdfName,
  });
};
