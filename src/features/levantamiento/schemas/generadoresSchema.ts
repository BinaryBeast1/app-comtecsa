import { z } from 'zod';

export const generadoresSchema = z.object({
  // Sección 1: Identificación
  ubicacion: z.string().min(1, 'Requerido'),
  fabricante: z.string().min(1, 'Requerido'),
  modelo: z.string().min(1, 'Requerido'),
  nSerie: z.string().min(1, 'Requerido'),
  anoFabricacion: z.string().min(4, 'Año inválido'),
  
  // Sección 2: Capacidad Operativa
  potenciaStandby: z.string().min(1, 'Requerido'),
  potenciaPrime: z.string().min(1, 'Requerido'),
  voltajeSalida: z.string().min(1, 'Requerido'),
  
  // Sección 3: Motor y Alternador
  marcaMotor: z.string().min(1, 'Requerido'),
  modeloMotor: z.string().min(1, 'Requerido'),
  horometro: z.string().min(1, 'Requerido'),
  
  // Sección 4: Control y Transferencia
  modeloPanelControl: z.string().min(1, 'Requerido'),
  estadoTTA: z.string().min(1, 'Requerido'),
  
  // Sección 5: Consumibles
  filtroAceite: z.string().optional(),
  filtroCombustible: z.string().optional(),
  filtroAire: z.string().optional(),
  
  // Sección 6: Sistema de Arranque
  cantidadBaterias: z.string().min(1, 'Requerido'),
  voltajeBaterias: z.string().min(1, 'Requerido'),
  estadoBornes: z.string().min(1, 'Requerido'),
  
  // Sección 7: Estado Mecánico
  fugasAceite: z.string().min(1, 'Requerido'),
  fugasRefrigerante: z.string().min(1, 'Requerido'),
  nivelCombustible: z.string().min(1, 'Requerido'),
  
  // Metadatos comunes
  observaciones: z.string().optional(),
});

export type GeneradoresFormValues = z.infer<typeof generadoresSchema>;
