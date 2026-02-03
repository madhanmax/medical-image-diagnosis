
export enum DiagnosisType {
  CHEST_XRAY = 'Chest X-Ray',
  BRAIN_MRI = 'Brain MRI',
  SKIN_LESION = 'Skin Lesion'
}

export interface ROI {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

export interface DiagnosisResult {
  diagnosis: string;
  confidence: number;
  findings: string[];
  recommendations: string[];
  suspectedROI?: ROI;
}

export interface ImageState {
  file: File | null;
  previewUrl: string | null;
  isProcessing: boolean;
  result: DiagnosisResult | null;
  error: string | null;
}
