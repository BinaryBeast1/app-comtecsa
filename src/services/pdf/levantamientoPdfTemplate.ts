import { LevantamientoFormData } from '@/types/levantamiento';

type PdfTemplateInput = LevantamientoFormData & {
  fotoBase64?: string;
  generatedAt: string;
};

export function buildLevantamientoPdfHtml(data: PdfTemplateInput): string {
  const fotoSection = data.fotoBase64
    ? `
      <section class="section">
        <h2>Evidencia fotográfica</h2>
        <figure class="photo-frame">
          <img src="data:image/jpeg;base64,${data.fotoBase64}" alt="Foto del levantamiento" />
          <figcaption>Captura registrada en terreno</figcaption>
        </figure>
      </section>
    `
    : `
      <section class="section">
        <h2>Evidencia fotográfica</h2>
        <p class="muted">No se adjuntó fotografía en este levantamiento.</p>
      </section>
    `;

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Informe de Levantamiento</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 20mm 16mm;
    }

    * {
      box-sizing: border-box;
    }

    body {
      font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      font-size: 11pt;
      line-height: 1.5;
      background: #ffffff;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 3px solid #1d4ed8;
      padding-bottom: 14px;
      margin-bottom: 22px;
    }

    .brand {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .brand-mark {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      background: linear-gradient(135deg, #1d4ed8, #0ea5e9);
      color: #fff;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
    }

    .brand h1 {
      margin: 0;
      font-size: 18pt;
      letter-spacing: -0.02em;
    }

    .brand p {
      margin: 2px 0 0;
      color: #64748b;
      font-size: 9pt;
    }

    .meta-box {
      text-align: right;
      font-size: 9pt;
      color: #475569;
    }

    .meta-box strong {
      display: block;
      color: #0f172a;
      font-size: 10pt;
      margin-bottom: 4px;
    }

    .badge {
      display: inline-block;
      margin-top: 8px;
      padding: 4px 10px;
      border-radius: 999px;
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 600;
      font-size: 8.5pt;
    }

    .section {
      margin-bottom: 18px;
      page-break-inside: avoid;
    }

    .section h2 {
      margin: 0 0 10px;
      font-size: 12pt;
      color: #1e293b;
      border-left: 4px solid #1d4ed8;
      padding-left: 10px;
    }

    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .card {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 14px;
      background: #f8fafc;
    }

    .label {
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
      margin-bottom: 4px;
    }

    .value {
      font-size: 11pt;
      font-weight: 600;
      color: #0f172a;
    }

    .observations {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 14px;
      background: #ffffff;
      min-height: 90px;
      white-space: pre-wrap;
    }

    .photo-frame {
      margin: 0;
      border: 1px solid #dbeafe;
      border-radius: 12px;
      overflow: hidden;
      background: #f1f5f9;
    }

    .photo-frame img {
      width: 100%;
      max-height: 280px;
      object-fit: cover;
      display: block;
    }

    .photo-frame figcaption {
      padding: 8px 12px;
      font-size: 8.5pt;
      color: #64748b;
      background: #eff6ff;
    }

    .muted {
      color: #64748b;
      font-style: italic;
    }

    .footer {
      margin-top: 28px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 8.5pt;
      color: #64748b;
    }

    .signature-block {
      margin-top: 26px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .signature-line {
      border-top: 1px solid #94a3b8;
      padding-top: 6px;
      text-align: center;
      font-size: 9pt;
      color: #475569;
    }
  </style>
</head>
<body>
  <header class="header">
    <div class="brand">
      <div class="brand-mark">IL</div>
      <div>
        <h1>Informe de Levantamiento</h1>
        <p>Documento generado en terreno · Uso corporativo</p>
      </div>
    </div>
    <div class="meta-box">
      <strong>Ref. ${escapeHtml(data.nombreProyecto).slice(0, 24)}</strong>
      <div>Fecha del levantamiento: ${escapeHtml(formatDate(data.fecha))}</div>
      <div>Generado: ${escapeHtml(formatDateTime(data.generatedAt))}</div>
      <span class="badge">Versión borrador</span>
    </div>
  </header>

  <section class="section">
    <h2>Datos generales</h2>
    <div class="grid">
      <div class="card">
        <div class="label">Proyecto</div>
        <div class="value">${escapeHtml(data.nombreProyecto)}</div>
      </div>
      <div class="card">
        <div class="label">Fecha</div>
        <div class="value">${escapeHtml(formatDate(data.fecha))}</div>
      </div>
    </div>
  </section>

  <section class="section">
    <h2>Observaciones</h2>
    <div class="observations">${escapeHtml(data.observaciones || 'Sin observaciones registradas.')}</div>
  </section>

  ${fotoSection}

  <section class="section signature-block">
    <div class="signature-line">Responsable de levantamiento</div>
    <div class="signature-line">Supervisor / Cliente</div>
  </section>

  <footer class="footer">
    <span>Informe Levantamiento App · Offline-first</span>
    <span>Página 1 de 1</span>
  </footer>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
