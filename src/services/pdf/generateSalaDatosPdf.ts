import * as Print from 'expo-print';

import { getReportTemplate } from '@/constants/reportTemplates';
import { SalaDatosFormValues } from '@/features/levantamiento/schemas/salaDatosSchema';
import {
  buildCoverPageHtml,
  buildPhotoGridHtml,
  getPdfBaseStyles,
} from '@/services/pdf/pdfCoverTemplate';
import { LOGO_BASE64 } from '@/services/pdf/logoBase64';

export async function generateSalaDatosPdf(
  values: SalaDatosFormValues,
  fotoCover: string | null,
  fotos: string[],
): Promise<string> {
  const template = getReportTemplate('saladdatos')!;
  const coverHtml = await buildCoverPageHtml({
    template,
    coverPhotoUri: fotoCover,
    specialist: values.especialista,
    date: values.fechaElaboracion,
    location: values.titulo,
    equipmentType: 'sala-datos',
  });
  const photoHtml = await buildPhotoGridHtml(fotos);
  const styles = getPdfBaseStyles(template.accentColor, template.accentDark);

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" /><style>${styles}</style></head><body>
    ${coverHtml}
    <div class="content-header">
      <img src="${LOGO_BASE64}" class="content-logo" />
      <div>
        <div class="doc-code">${values.nDocumento}</div>
        <h1 style="margin:0;color:${template.accentDark};font-size:18pt;">${values.titulo}</h1>
        <div style="color:#64748b;margin-top:4px;">Instructivo de Trabajo Seguro</div>
      </div>
    </div>
    <div class="cover-info-grid">
      <div class="info-card"><div class="info-label">Especialista</div><div class="info-value">${values.especialista}</div></div>
      <div class="info-card"><div class="info-label">Fecha elaboración</div><div class="info-value">${values.fechaElaboracion}</div></div>
      <div class="info-card"><div class="info-label">Aprobado por</div><div class="info-value">${values.aprobador}</div></div>
    </div>
    <div class="section">
      <div class="section-title">Equipo de Clima y Energía</div>
      <div class="section-content"><strong>Modelo/Marca:</strong> ${values.equipoClima}<br/><strong>N° Serie:</strong> ${values.nSerieClima}</div>
    </div>
    <div class="section">
      <div class="section-title">Inspección Visual y Funcional</div>
      <div class="section-content">${values.inspeccionVisual}</div>
    </div>
    <div class="section">
      <div class="section-title">Levantamiento de Infraestructura Eléctrica</div>
      <div class="section-content">${values.levantamientoElectrico}</div>
    </div>
    ${photoHtml}
    <div class="footer">Generado por Informe Levantamiento App · Offline-first</div>
  </body></html>`;

  const { uri } = await Print.printToFileAsync({ html, base64: false });
  return uri;
}
