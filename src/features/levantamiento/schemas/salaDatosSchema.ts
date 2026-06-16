import { z } from 'zod';

export const salaDatosSchema = z.object({
  // Sección 1: Inspección Visual y Funcional Inicial
  ubicacionEquipo: z.string().min(1, 'Requerido'),
  coherenciaPlanos: z.string().min(1, 'Requerido'),
  inventarioComponentes: z.string().min(1, 'Requerido'),
  estadoOperativo: z.string().min(1, 'Requerido'),
  integridadFisica: z.string().min(1, 'Requerido'),
  conectividadMonitoreo: z.string().min(1, 'Requerido'),
  auditaAlarmas: z.string().min(1, 'Requerido'),
  documentacionTecnica: z.string().optional(),
  
  // Sección 2: Levantamiento de Infraestructura Eléctrica
  trazabilidadAlimentacion: z.string().min(1, 'Requerido'),
  analisisCargaRed: z.string().optional(),
  respaldoDocumental: z.string().optional(),
  
  // Sección 3: Condiciones Inseguras
  condicionesInseguras: z.string().optional(),
  
  // Metadatos comunes
  observaciones: z.string().optional(),
});

export type SalaDatosFormValues = z.infer<typeof salaDatosSchema>;
