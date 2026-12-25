import { CanvasTextLine } from "./types";

export interface NumberPlatePreset {
  id: string;
  name: string;
  textColor: string;
  bgColor: string;
  frameColor: string;
  accentColor: string;
  borderThickness: number;
  doubleBorder?: boolean;
}

export const NUMBER_PLATE_PRESETS: NumberPlatePreset[] = [
  {
    id: "pearl",
    name: "Pearl",
    textColor: "#131416",
    bgColor: "#ffffff",
    frameColor: "#131416",
    accentColor: "#131416",
    borderThickness: 8,
  },
  {
    id: "amber",
    name: "Amber",
    textColor: "#121212",
    bgColor: "#ffce38",
    frameColor: "#121212",
    accentColor: "#121212",
    borderThickness: 8,
    doubleBorder: true,
  },
  {
    id: "midnight",
    name: "Midnight",
    textColor: "#ffffff",
    bgColor: "#132033",
    frameColor: "#ffffff",
    accentColor: "#ffffff",
    borderThickness: 8,
  },
  {
    id: "ocean",
    name: "Ocean",
    textColor: "#123c66",
    bgColor: "#effaff",
    frameColor: "#123c66",
    accentColor: "#123c66",
    borderThickness: 8,
  },
  {
    id: "vintage",
    name: "Vintage",
    textColor: "#472d21",
    bgColor: "#fff2da",
    frameColor: "#472d21",
    accentColor: "#472d21",
    borderThickness: 8,
    doubleBorder: true,
  },
  {
    id: "graphite",
    name: "Graphite",
    textColor: "#f4d69b",
    bgColor: "#30343b",
    frameColor: "#f4d69b",
    accentColor: "#f4d69b",
    borderThickness: 8,
  },
];

export const PLATE_DEFAULTS = {
  car: { widthMm: 252, heightMm: 59.4, logoSize: 58, logoX: 7.5, logoY: 50 },
  motorbike: { widthMm: 168, heightMm: 126, logoSize: 27, logoX: 14, logoY: 28 },
};

export function createDefaultPlateLines(
  vehicleType: "car" | "motorbike",
  color: string
): CanvasTextLine[] {
  if (vehicleType === "motorbike") {
    return [
      { id: "wp", label: "WP", text: "WP", font: "Arial", color, bold: true, fontSize: 112, widthPct: 24, x: 37, y: 28 },
      { id: "abc", label: "ABC", text: "ABC", font: "Arial", color, bold: true, fontSize: 182, widthPct: 48, x: 70, y: 28 },
      { id: "num", label: "1234", text: "1234", font: "Arial", color, bold: true, fontSize: 250, widthPct: 86, x: 50, y: 72 },
    ];
  }
  return [
    { id: "wp", label: "WP", text: "WP", font: "Arial", color, bold: true, fontSize: 120, widthPct: 17, x: 21, y: 50 },
    { id: "abc", label: "ABC", text: "ABC", font: "Arial", color, bold: true, fontSize: 175, widthPct: 28, x: 43, y: 50 },
    { id: "dash", label: "–", text: "-", font: "Arial", color, bold: true, fontSize: 145, widthPct: 10, x: 59, y: 50 },
    { id: "num", label: "1234", text: "1234", font: "Arial", color, bold: true, fontSize: 175, widthPct: 33, x: 79, y: 50 },
  ];
}
