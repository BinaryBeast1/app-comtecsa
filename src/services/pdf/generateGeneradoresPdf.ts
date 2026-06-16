import * as Print from 'expo-print';

import { getReportTemplate } from '@/constants/reportTemplates';
import { GeneradoresFormValues } from '@/features/levantamiento/schemas/generadoresSchema';
import {
  buildCoverPageHtml,
  buildPhotoGridHtml,
  getPdfBaseStyles,
} from '@/services/pdf/pdfCoverTemplate';
import { LOGO_BASE64 } from '@/services/pdf/logoBase64';

export async function generateGeneradoresPdf(
  values: GeneradoresFormValues,
  fotoCover: string | null,
  fotos: string[],
): Promise<string> {
  const template = getReportTemplate('generadores')!;
  const coverHtml = await buildCoverPageHtml({
    template,
    coverPhotoUri: fotoCover,
    specialist: values.fabricante,
    location: values.ubicacion,
    equipmentType: 'generadores',
  });
  const photoHtml = await buildPhotoGridHtml(fotos);
  const styles = getPdfBaseStyles(template.accentColor, template.accentDark);

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /><style>${styles}</style></head><body>
    ${coverHtml}
    <div class="content-header">
      <img src="${LOGO_BASE64}" class="content-logo" />
      <div>
        <div class="doc-code">${template.documentCode}</div>
        <h1 style="margin:0;color:${template.accentDark};font-size:18pt;">Informe de Levantamiento en Terreno</h1>
        <div style="color:#64748b;margin-top:4px;">Grupo Generadores · Especificaciones técnicas</div>
      </div>
    </div>
    <div class="section">
      <div class="section-title">Especificaciones Técnicas</div>
      <table>
        <tr><th>TAG del Equipo</th><td>${values.tagEquipo}</td></tr>
        <tr><th>Ubicación / Faena</th><td>${values.ubicacion}</td></tr>
        <tr><th>Fabricante / Ensamblador</th><td>${values.fabricante}</td></tr>
        <tr><th>Modelo del Grupo</th><td>${values.modelo}</td></tr>
        <tr><th>Número de Serie</th><td>${values.nSerie}</td></tr>
        <tr><th>Año de Fabricación</th><td>${values.anoFabricacion}</td></tr>
        <tr><th>Tipo de Aplicación</th><td>${values.tipoAplicacion}</td></tr>
        <tr><th>Potencia Standby</th><td>${values.potenciaStandby}</td></tr>
        <tr><th>Potencia Prime</th><td>${values.potenciaPrime}</td></tr>
        <tr><th>Voltaje Nominal de Salida</th><td>${values.voltaje}</td></tr>
        <tr><th>Corriente Nominal</th><td>${values.corriente}</td></tr>
        <tr><th>Frecuencia</th><td>${values.frecuencia} Hz</td></tr>
        <tr><th>Número de Fases</th><td>${values.nFases}</td></tr>
        <tr><th>Factor de Potencia Nominal</th><td>${values.factorPotencia}</td></tr>
      </table>
    </div>
    ${values.observaciones ? `<div class="section"><div class="section-title">Observaciones</div><div class="section-content">${values.observaciones}</div></div>` : ''}
    ${photoHtml}
    <div class="footer">Generado por Informe Levantamiento App · Offline-first</div>
  </body></html>`;

  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return uri;
}
