import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const POINT_PER_PX = 0.75;
export const MAX_PDF_DIMENSION_POINTS = 14_400;
export const SCALE = 7;

export const useDownloadDashboardPdf = () => {
  const handleDownloadPdf = async (pdfName: string): Promise<void> => {
    const element = document.getElementById("dashboard-root");

    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: SCALE,
        useCORS: true,
        logging: true,
        backgroundColor: "#000",
      });

      generateSinglePagePdf(canvas, pdfName);
    } catch (error) {
      console.error("PDF generation failed", error);
    }
  };

  return {
    handleDownloadPdf,
  };
};

const generateSinglePagePdf = (
  canvas: HTMLCanvasElement,
  pdfName: string,
): void => {
  const { widthInPoints, heightInPoints, dimensionScaleFactor } =
    getPdfDimensions({
      widthInPixels: canvas.width,
      heightInPixels: canvas.height,
    });

  const pdf = new jsPDF({
    orientation: widthInPoints > heightInPoints ? "landscape" : "portrait",
    unit: "pt",
    format: [widthInPoints, heightInPoints],
  });

  const scaleFactor = POINT_PER_PX * dimensionScaleFactor;
  const imageData = canvas.toDataURL("image/jpeg");

  pdf.addImage(
    imageData,
    "JPEG",
    0,
    0,
    canvas.width * scaleFactor,
    canvas.height * scaleFactor,
  );

  pdf.save(`${pdfName}.pdf`);
};

export const getPdfDimensions = ({
  widthInPixels,
  heightInPixels,
}: {
  widthInPixels: number;
  heightInPixels: number;
}) => {
  const rawWidth = widthInPixels * POINT_PER_PX;
  const rawHeight = heightInPixels * POINT_PER_PX;

  const scaleRequired =
    rawWidth > MAX_PDF_DIMENSION_POINTS || rawHeight > MAX_PDF_DIMENSION_POINTS;

  if (!scaleRequired) {
    return {
      widthInPoints: rawWidth,
      heightInPoints: rawHeight,
      dimensionScaleFactor: 1,
    };
  }

  const scale = Math.min(
    MAX_PDF_DIMENSION_POINTS / rawWidth,
    MAX_PDF_DIMENSION_POINTS / rawHeight,
  );

  return {
    widthInPoints: rawWidth * scale,
    heightInPoints: rawHeight * scale,
    dimensionScaleFactor: scale,
  };
};
