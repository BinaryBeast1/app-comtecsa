export type LevantamientoFormData = {
  nombreProyecto: string;
  fecha: string;
  observaciones: string;
  fotoUri?: string;
};

export type LevantamientoRecord = LevantamientoFormData & {
  id: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: 'pending' | 'synced';
  pdfUri?: string;
};
