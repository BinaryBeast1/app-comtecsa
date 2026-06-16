import * as Print from 'expo-print';

import { getReportTemplate } from '@/constants/reportTemplates';
import { ClimatizacionFormValues } from '@/features/levantamiento/schemas/climatizacionSchema';
import {
  buildCoverPageHtml,
  buildPhotoGridHtml,
  getPdfBaseStyles,
} from '@/services/pdf/pdfCoverTemplate';
import { LOGO_BASE64 } from '@/services/pdf/logoBase64';

export async function generateClimatizacionPdf(
  values: ClimatizacionFormValues,
  fotoCover: string | null,
  fotos: string[],
): Promise<string> {
  const template = getReportTemplate('climatizacion')!;
  const coverHtml = await buildCoverPageHtml({
    template,
    coverPhotoUri: fotoCover,
    location: values.ubicacion,
    equipmentType: 'climatizacion',
  });
  const photoHtml = await buildPhotoGridHtml(fotos);
  const styles = getPdfBaseStyles(template.accentColor, template.accentDark);

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /><style>${styles}</style></head><body>
    ${coverHtml}
    <div class="content-header">
      <img src="${LOGO_BASE64}" class="content-logo" />
      <div>
        <div class="doc-code">${template.documentCode}</div>
        <h1 style="margin:0;color:${template.accentDark};font-size:18pt;">Climatización de Precisión</h1>
      </div>
    </div>
    <div class="section"><div class="section-title">Identificación y Capacidad</div><table>
      <tr><th>Ubicación</th><td>${values.ubicacion}</td></tr>
      <tr><th>Fabricante</th><td>${values.fabricante}</td></tr>
      <tr><th>Modelo</th><td>${values.modelo}</td></tr>
      <tr><th>N° Serie</th><td>${values.nSerie}</td></tr>
      <tr><th>Capacidad TR/BTU</th><td>${values.capacidad}</td></tr>
      <tr><th>Gas refrigerante</th><td>${values.refrigerante}</td></tr>
      <tr><th>Tipo de descarga</th><td>${values.descarga}</td></tr>
      <tr><th>Consumo eléctrico</th><td>${values.consumoElectrico || 'N/A'}</td></tr>
    </table></div>
    <div class="section"><div class="section-title">Observaciones técnicas</div><div class="section-content">${values.observaciones}</div></div>
    ${photoHtml}
    <div class="footer">Generado por Informe Levantamiento App</div>
  </body></html>`;

  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return uri;
}
