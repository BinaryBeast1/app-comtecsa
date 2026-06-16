export type ReportTemplateId =
  | 'generadores'
  | 'saladdatos'
  | 'ups'
  | 'climatizacion';

export type ReportTemplate = {
  id: ReportTemplateId;
  title: string;
  subtitle: string;
  description: string;
  documentCode: string;
  contractRef: string;
  division: string;
  coverImage: string;
  accentColor: string;
  accentDark: string;
  available: boolean;
};

export const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'generadores',
    title: 'Grupos Generadores',
    subtitle: 'Respaldo de Energía Primario',
    description:
      'Levantamiento técnico de motores, alternadores, TTA/ATS, baterías y consumibles según planilla Excel.',
    documentCode: 'ITS-GG-001',
    contractRef: 'N°4600031471',
    division: 'DIVISIÓN SALVADOR',
    coverImage:
      'https://images.unsplash.com/photo-1581092335397-9583eb92d232?q=80&w=1200&auto=format&fit=crop',
    accentColor: '#0ea5e9',
    accentDark: '#0284c7',
    available: true,
  },
  {
    id: 'saladdatos',
    title: 'Sala de Datos',
    subtitle: 'Instructivo ITS-LSD-001',
    description:
      'Inspección de datacenter: energía, climatización, seguridad e infraestructura crítica.',
    documentCode: 'ITS-LSD-001',
    contractRef: 'N°4600031471',
    division: 'DIVISIÓN SALVADOR',
    coverImage:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop',
    accentColor: '#8b5cf6',
    accentDark: '#6d28d9',
    available: true,
  },
  {
    id: 'ups',
    title: 'Sistema UPS',
    subtitle: 'Respaldo de Energía',
    description:
      'Registro de UPS online, bypass, módulos de potencia, firmware y alarmas activas.',
    documentCode: 'ITS-UPS-001',
    contractRef: 'N°4600031471',
    division: 'DIVISIÓN SALVADOR',
    coverImage:
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1200&auto=format&fit=crop',
    accentColor: '#10b981',
    accentDark: '#059669',
    available: true,
  },
  {
    id: 'climatizacion',
    title: 'Climatización',
    subtitle: 'Precisión / Aire Acondicionado',
    description:
      'Capacidad TR/BTU, refrigerante, descarga, humidificación y estado de drenaje.',
    documentCode: 'ITS-CLI-001',
    contractRef: 'N°4600031471',
    division: 'DIVISIÓN SALVADOR',
    coverImage:
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=1200&auto=format&fit=crop',
    accentColor: '#f59e0b',
    accentDark: '#d97706',
    available: true,
  },
];

export function getReportTemplate(id: string): ReportTemplate | undefined {
  return REPORT_TEMPLATES.find((template) => template.id === id);
}
