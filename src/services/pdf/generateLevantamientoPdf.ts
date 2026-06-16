import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';

import { buildLevantamientoPdfHtml } from '@/services/pdf/levantamientoPdfTemplate';
import { LevantamientoFormData } from '@/types/levantamiento';

const PDF_DIR = `${FileSystem.documentDirectory}reports/`;

async function ensureReportsDirectory(): Promise<void> {
  const info = await FileSystem.getInfoAsync(PDF_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(PDF_DIR, { intermediates: true });
  }
}

async function readPhotoAsBase64(uri?: string): Promise<string | undefined> {
  if (!uri) {
    return undefined;
  }

  return FileSystem.readAsStringAsync(uri, {
    encoding: 'base64',
  });
}

export async function generateLevantamientoPdf(
  formData: LevantamientoFormData,
): Promise<{ uri: string; fileName: string }> {
  await ensureReportsDirectory();

  const fotoBase64 = await readPhotoAsBase64(formData.fotoUri);
  const generatedAt = new Date().toISOString();

  const html = buildLevantamientoPdfHtml({
    ...formData,
    fotoBase64,
    generatedAt,
  });

  const { uri: tempUri } = await Print.printToFileAsync({
    html,
    base64: false,
  });

  const safeProjectName = formData.nombreProyecto
    .trim()
    .replace(/[^a-zA-Z0-9-_ ]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 40) || 'levantamiento';

  const fileName = `informe-${safeProjectName}-${Date.now()}.pdf`;
  const finalUri = `${PDF_DIR}${fileName}`;

  await FileSystem.moveAsync({
    from: tempUri,
    to: finalUri,
  });

  return { uri: finalUri, fileName };
}
