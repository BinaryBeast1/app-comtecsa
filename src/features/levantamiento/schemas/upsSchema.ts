import { z } from 'zod';

export const upsSchema = z.object({
  // Sección 1: Datos Nominales
  ubicacion: z.string().min(1, 'Requerido'),
  fabricante: z.string().min(1, 'Requerido'),
  modelo: z.string().min(1, 'Requerido'),
  nSerie: z.string().min(1, 'Requerido'),
  potenciaKva: z.string().min(1, 'Requerido'),
  factorPotencia: z.string().min(1, 'Requerido'),
  anoFabricacion: z.string().min(4, 'Año inválido'),
  
  // Sección 2: Arquitectura
  tipoArquitectura: z.string().min(1, 'Requerido'),
  fasesEntrada: z.string().min(1, 'Requerido'),
  fasesSalida: z.string().min(1, 'Requerido'),
  
  // Sección 3: Parámetros Eléctricos
  tension: z.string().min(1, 'Requerido'),
  frecuencia: z.string().min(1, 'Requerido'),
  tableroBypass: z.string().min(1, 'Requerido'),
  
  // Sección 4: Configuración Modular
  modulosPotenciaInstalados: z.string().optional(),
  modulosPotenciaOperativos: z.string().optional(),
  
  // Sección 5: Sistema
  versionFirmware: z.string().min(1, 'Requerido'),
  historicoAlarmas: z.string().optional(),
  
  // Sección 6: Entorno
  tipoSuelo: z.string().min(1, 'Requerido'),
  calidadAnclajeSmico: z.string().min(1, 'Requerido'),
  
  // Metadatos comunes
  observaciones: z.string().optional(),
});

export type UpsFormValues = z.infer<typeof upsSchema>;
