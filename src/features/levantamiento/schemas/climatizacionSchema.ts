import { z } from 'zod';

export const climatizacionSchema = z.object({
  // Sección 1: Identificación
  ubicacion: z.string().min(1, 'Requerido'),
  fabricanteEvaporadora: z.string().min(1, 'Requerido'),
  modeloEvaporadora: z.string().min(1, 'Requerido'),
  serieEvaporadora: z.string().min(1, 'Requerido'),
  
  fabricanteCondensadora: z.string().optional(),
  modeloCondensadora: z.string().optional(),
  serieCondensadora: z.string().optional(),
  
  // Sección 2: Capacidad Técnica
  capacidadBTU: z.string().min(1, 'Requerido'),
  gasRefrigerante: z.string().min(1, 'Requerido'),
  
  // Sección 3: Configuración
  tipoDescarga: z.string().min(1, 'Requerido'),
  ubicacionPasillo: z.string().min(1, 'Requerido'),
  
  // Sección 4: Componentes Críticos
  sistemaHumidificacion: z.string().min(1, 'Requerido'),
  consumoElectrico: z.string().optional(),
  sistemaDrenaje: z.string().min(1, 'Requerido'),
  estadoBombasCondensado: z.string().optional(),
  
  // Metadatos comunes
  observaciones: z.string().optional(),
});

export type ClimatizacionFormValues = z.infer<typeof climatizacionSchema>;
