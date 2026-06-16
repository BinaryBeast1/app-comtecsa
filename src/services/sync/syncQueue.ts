import { LevantamientoRecord } from '@/types/levantamiento';

/**
 * Cola de sincronización (fase 2).
 * Cuando hay conectividad, sube registros pending + archivos adjuntos al backend.
 */
export type SyncJob = {
  levantamientoId: string;
  payload: LevantamientoRecord;
  retries: number;
};

export async function enqueueSyncJob(record: LevantamientoRecord): Promise<SyncJob> {
  return {
    levantamientoId: record.id,
    payload: record,
    retries: 0,
  };
}

export async function processSyncQueue(
  jobs: SyncJob[],
  upload: (job: SyncJob) => Promise<void>,
): Promise<void> {
  for (const job of jobs) {
    await upload(job);
  }
}
