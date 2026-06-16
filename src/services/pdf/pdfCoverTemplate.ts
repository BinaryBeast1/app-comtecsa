import * as FileSystem from 'expo-file-system/legacy';

import { ReportTemplate } from '@/constants/reportTemplates';
import { LOGO_BASE64 } from '@/services/pdf/logoBase64';
import { loadCoverPhotoBase64 } from '@/services/pdf/coverPhotoLoader';

type CoverPageInput = {
  template: ReportTemplate;
  coverPhotoUri?: string;
  specialist?: string;
  date?: string;
  location?: string;
  equipmentType?: 'generadores' | 'ups' | 'climatizacion' | 'sala-datos';
};

function getEquipmentSvg(type: string): string {
  const svgs: Record<string, string> = {
    generadores: `
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:100%;">
        <defs><linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#00d9ff;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#0066ff;stop-opacity:1" />
        </linearGradient></defs>
        <rect width="200" height="200" fill="url(#grad1)"/>
        <g transform="translate(50,40)">
          <rect x="10" y="30" width="80" height="50" fill="#fff" rx="4"/>
          <circle cx="30" cy="70" r="8" fill="#ff6b35"/>
          <circle cx="50" cy="70" r="8" fill="#ff6b35"/>
          <circle cx="70" cy="70" r="8" fill="#ff6b35"/>
          <path d="M30,25 Q30,20 35,20 L75,20 Q80,20 80,25" fill="#ffd700" stroke="#ff6b35" stroke-width="2"/>
          <text x="50" y="115" font-size="16" font-weight="bold" text-anchor="middle" fill="#fff">GENERADOR</text>
        </g>
      </svg>
    `,
    ups: `
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:100%;">
        <defs><linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#00d26a;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#00a652;stop-opacity:1" />
        </linearGradient></defs>
        <rect width="200" height="200" fill="url(#grad2)"/>
        <g transform="translate(50,30)">
          <rect x="5" y="15" width="90" height="100" fill="#fff" rx="6" stroke="#00a652" stroke-width="2"/>
          <rect x="15" y="25" width="20" height="30" fill="#00a652"/>
          <rect x="40" y="25" width="20" height="30" fill="#00a652"/>
          <rect x="65" y="25" width="20" height="30" fill="#00a652"/>
          <circle cx="15" cy="70" r="6" fill="#ffb800"/>
          <circle cx="40" cy="70" r="6" fill="#ffb800"/>
          <circle cx="65" cy="70" r="6" fill="#ffb800"/>
          <text x="50" y="110" font-size="18" font-weight="bold" text-anchor="middle" fill="#fff">UPS</text>
        </g>
      </svg>
    `,
    climatizacion: `
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:100%;">
        <defs><linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#64b5f6;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#1e88e5;stop-opacity:1" />
        </linearGradient></defs>
        <rect width="200" height="200" fill="url(#grad3)"/>
        <g transform="translate(40,35)">
          <rect x="10" y="20" width="100" height="50" fill="#fff" rx="4" stroke="#1e88e5" stroke-width="2"/>
          <circle cx="25" cy="45" r="4" fill="#1e88e5"/>
          <circle cx="40" cy="45" r="4" fill="#1e88e5"/>
          <circle cx="55" cy="45" r="4" fill="#1e88e5"/>
          <circle cx="70" cy="45" r="4" fill="#1e88e5"/>
          <circle cx="85" cy="45" r="4" fill="#1e88e5"/>
          <path d="M20,10 Q20,0 30,0" stroke="#fff" stroke-width="3" fill="none"/>
          <path d="M50,10 Q50,0 60,0" stroke="#fff" stroke-width="3" fill="none"/>
          <path d="M80,10 Q80,0 90,0" stroke="#fff" stroke-width="3" fill="none"/>
          <text x="60" y="95" font-size="16" font-weight="bold" text-anchor="middle" fill="#fff">CLIMATIZACIÓN</text>
        </g>
      </svg>
    `,
    'sala-datos': `
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:100%;">
        <defs><linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#9c27b0;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#6a1b9a;stop-opacity:1" />
        </linearGradient></defs>
        <rect width="200" height="200" fill="url(#grad4)"/>
        <g transform="translate(35,25)">
          <rect x="0" y="0" width="25" height="35" fill="#fff" stroke="#6a1b9a" stroke-width="1.5" rx="2"/>
          <rect x="1" y="2" width="23" height="10" fill="#6a1b9a"/>
          <circle cx="7" cy="22" r="1.5" fill="#00ff00"/>
          <circle cx="13" cy="22" r="1.5" fill="#00ff00"/>
          <circle cx="19" cy="22" r="1.5" fill="#ff6b35"/>
          <rect x="35" y="0" width="25" height="35" fill="#fff" stroke="#6a1b9a" stroke-width="1.5" rx="2"/>
          <rect x="36" y="2" width="23" height="10" fill="#6a1b9a"/>
          <circle cx="42" cy="22" r="1.5" fill="#00ff00"/>
          <circle cx="48" cy="22" r="1.5" fill="#00ff00"/>
          <circle cx="54" cy="22" r="1.5" fill="#ff6b35"/>
          <rect x="70" y="0" width="25" height="35" fill="#fff" stroke="#6a1b9a" stroke-width="1.5" rx="2"/>
          <rect x="71" y="2" width="23" height="10" fill="#6a1b9a"/>
          <circle cx="77" cy="22" r="1.5" fill="#00ff00"/>
          <circle cx="83" cy="22" r="1.5" fill="#00ff00"/>
          <circle cx="89" cy="22" r="1.5" fill="#ff6b35"/>
          <text x="50" y="70" font-size="16" font-weight="bold" text-anchor="middle" fill="#fff">DATA CENTER</text>
        </g>
      </svg>
    `,
  };
  return svgs[type] || svgs['generadores'];
}

export async function buildCoverPageHtml(input: CoverPageInput): Promise<string> {
  const { template, specialist, date, location, equipmentType = 'generadores' } = input;
  let coverPhotoHtml = '';

  if (input.coverPhotoUri) {
    try {
      const base64 = await FileSystem.readAsStringAsync(input.coverPhotoUri, {
        encoding: 'base64',
      });
      const ext = input.coverPhotoUri.split('.').pop()?.toLowerCase() === 'png' ? 'png' : 'jpeg';
      coverPhotoHtml = `<img class="cover-photo" src="data:image/${ext};base64,${base64}" alt="Evidencia en terreno" />`;
    } catch {
      // Fallback to asset photo or SVG
      const assetPhoto = await loadCoverPhotoBase64(equipmentType as any);
      coverPhotoHtml = assetPhoto || `<div class="cover-photo fallback">${getEquipmentSvg(equipmentType)}</div>`;
    }
  } else {
    // Try to load from assets first, fallback to SVG
    const assetPhoto = await loadCoverPhotoBase64(equipmentType as any);
    coverPhotoHtml = assetPhoto || `<div class="cover-photo fallback">${getEquipmentSvg(equipmentType)}</div>`;
  }

  const formattedDate =
    date ??
    new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

  return `
    <section class="cover-page">
      <div class="cover-top">
        <img src="${LOGO_BASE64}" class="cover-logo" alt="Logo" />
        <div class="cover-meta">
          <div class="contract">${escapeHtml(template.contractRef)}</div>
          <div class="contract-desc">Servicios de Mantenimiento, Monitoreo, Ingeniería y Montaje de Infraestructura</div>
        </div>
      </div>

      <div class="cover-hero">
        ${coverPhotoHtml}
        <div class="cover-overlay">
          <div class="doc-code">${escapeHtml(template.documentCode)}</div>
          <h1 class="cover-title">INSTRUCTIVO DE TRABAJO SEGURO</h1>
          <h2 class="cover-subtitle">${escapeHtml(template.title.toUpperCase())}</h2>
          <div class="cover-division">${escapeHtml(template.division)}</div>
        </div>
      </div>

      <div class="cover-info-grid">
        <div class="info-card">
          <div class="info-label">Especialista</div>
          <div class="info-value">${escapeHtml(specialist || 'Por definir')}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Fecha</div>
          <div class="info-value">${escapeHtml(formattedDate)}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Ubicación / Faena</div>
          <div class="info-value">${escapeHtml(location || 'Sitio en levantamiento')}</div>
        </div>
        <div class="info-card">
          <div class="info-label">Tipo de informe</div>
          <div class="info-value">${escapeHtml(template.subtitle)}</div>
        </div>
      </div>

      <div class="approval-table">
        <div class="approval-row header">
          <div>Rol</div><div>Responsable</div><div>Fecha</div><div>Firma</div>
        </div>
        <div class="approval-row"><div>Elaborado por</div><div>${escapeHtml(specialist || '')}</div><div>${escapeHtml(formattedDate)}</div><div></div></div>
        <div class="approval-row"><div>Revisado por</div><div></div><div></div><div></div></div>
        <div class="approval-row"><div>Aprobado por</div><div></div><div></div><div></div></div>
      </div>
    </section>
  `;
}

export function getPdfBaseStyles(accentColor: string, accentDark: string): string {
  return `
    @page { size: A4; margin: 14mm 12mm 16mm 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Helvetica, Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      font-size: 10.5pt;
      line-height: 1.45;
    }
    .cover-page { page-break-after: always; min-height: 250mm; }
    .cover-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
    .cover-logo { width: 110px; height: auto; }
    .cover-meta { text-align: right; max-width: 58%; }
    .contract { font-weight: 800; color: ${accentDark}; font-size: 11pt; }
    .contract-desc { color: #64748b; font-size: 8.5pt; margin-top: 4px; }
    .cover-hero { position: relative; border-radius: 16px; overflow: hidden; margin-bottom: 18px; border: 1px solid #dbeafe; }
    .cover-photo { width: 100%; height: 360px; object-fit: cover; display: block; background: linear-gradient(135deg, ${accentColor}, ${accentDark}); }
    .cover-photo.fallback { display:flex; align-items:center; justify-content:center; color:#fff; font-size:18pt; font-weight:700; height: 360px; }
    .cover-overlay {
      position: absolute; inset: 0;
      background: linear-gradient(180deg, rgba(15,23,42,0.15) 0%, rgba(15,23,42,0.88) 100%);
      display: flex; flex-direction: column; justify-content: flex-end;
      padding: 24px; color: #fff;
    }
    .doc-code { display:inline-block; background: rgba(255,255,255,0.15); padding: 4px 10px; border-radius: 999px; font-size: 9pt; margin-bottom: 8px; }
    .cover-title { margin: 0; font-size: 20pt; letter-spacing: 0.04em; }
    .cover-subtitle { margin: 6px 0 0; font-size: 14pt; color: #e2e8f0; }
    .cover-division { margin-top: 10px; font-weight: 700; letter-spacing: 0.08em; }
    .cover-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
    .info-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; background: #f8fafc; }
    .info-label { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; }
    .info-value { margin-top: 4px; font-weight: 700; color: #0f172a; }
    .approval-table { border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; }
    .approval-row { display: grid; grid-template-columns: 1.1fr 1.4fr 0.9fr 0.8fr; }
    .approval-row > div { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; min-height: 34px; }
    .approval-row.header { background: ${accentColor}; color: #fff; font-weight: 700; }
    .content-header { display:flex; align-items:center; gap:14px; border-bottom:3px solid ${accentColor}; padding-bottom:14px; margin-bottom:22px; }
    .content-logo { width:90px; height:auto; }
    .section { margin-bottom: 22px; page-break-inside: avoid; }
    .section-title { font-size: 12pt; font-weight: 700; color: #fff; background: ${accentColor}; padding: 8px 12px; border-radius: 8px 8px 0 0; margin: 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; border: 1px solid #e2e8f0; text-align: left; vertical-align: top; }
    th { width: 38%; background: #f8fafc; font-weight: 700; color: #0f172a; }
    td { color: #334155; }
    .section-content { padding: 14px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px; white-space: pre-wrap; }
    .photo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
    .photo-grid img { width: 100%; height: 180px; object-fit: cover; border-radius: 8px; border: 1px solid #dbeafe; }
    .footer { margin-top: 30px; text-align: center; color: #94a3b8; font-size: 9pt; border-top: 1px solid #e2e8f0; padding-top: 12px; }
  `;
}

export async function buildPhotoGridHtml(fotos: string[]): Promise<string> {
  if (!fotos.length) return '';

  let imagesHtml = '';
  for (const uri of fotos) {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
      const ext = uri.split('.').pop()?.toLowerCase() === 'png' ? 'png' : 'jpeg';
      imagesHtml += `<img src="data:image/${ext};base64,${base64}" alt="Evidencia" />`;
    } catch {
      // skip broken photo
    }
  }

  if (!imagesHtml) return '';

  return `
    <div class="section" style="page-break-before: always;">
      <div class="section-title">Evidencia Fotográfica</div>
      <div class="section-content">
        <div class="photo-grid">${imagesHtml}</div>
      </div>
    </div>
  `;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
