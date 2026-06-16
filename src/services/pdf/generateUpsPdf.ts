import * as Print from 'expo-print';

import { getReportTemplate } from '@/constants/reportTemplates';
import { UpsFormValues } from '@/features/levantamiento/schemas/upsSchema';
import {
  buildCoverPageHtml,
  buildPhotoGridHtml,
  getPdfBaseStyles,
} from '@/services/pdf/pdfCoverTemplate';
import { LOGO_BASE64 } from '@/services/pdf/logoBase64';

export async function generateUpsPdf(values: UpsFormValues, fotoCover: string | null, fotos: string[]): Promise<string> {
  const template = getReportTemplate('ups')!;
  const coverHtml = await buildCoverPageHtml({
    template,
    coverPhotoUri: fotoCover,
    location: values.ubicacion,
    equipmentType: 'ups',
  });
  const photoHtml = await buildPhotoGridHtml(fotos);
  const styles = getPdfBaseStyles(template.accentColor, template.accentDark);

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /><style>${styles}</style></head><body>
    ${coverHtml}
    <div class="content-header">
      <img src="${LOGO_BASE64}" class="content-logo" />
      <div>
        <div class="doc-code">${template.documentCode}</div>
        <h1 style="margin:0;color:${template.accentDark};font-size:18pt;">Registro Técnico UPS</h1>
      </div>
    </div>
    <div class="section"><div class="section-title">Datos Nominales</div><table>
      <tr><th>TAG</th><td>${values.tagEquipo}</td></tr>
      <tr><th>Ubicación</th><td>${values.ubicacion}</td></tr>
      <tr><th>Fabricante</th><td>${values.fabricante}</td></tr>
      <tr><th>Modelo</th><td>${values.modelo}</td></tr>
      <tr><th>N° Serie</th><td>${values.nSerie}</td></tr>
      <tr><th>Potencia kVA/kW</th><td>${values.potenciaKva}</td></tr>
      <tr><th>Arquitectura</th><td>${values.arquitectura}</td></tr>
      <tr><th>Fases</th><td>${values.fases}</td></tr>
      <tr><th>Firmware</th><td>${values.firmware || 'N/A'}</td></tr>
      <tr><th>Alarmas / Eventos</th><td>${values.alarmas}</td></tr>
    </table></div>
    ${values.observaciones ? `<div class="section"><div class="section-title">Observaciones</div><div class="section-content">${values.observaciones}</div></div>` : ''}
    ${photoHtml}
    <div class="footer">Generado por Informe Levantamiento App</div>
  </body></html>`;

  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return uri;
}
