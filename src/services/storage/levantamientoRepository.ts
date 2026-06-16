import * as FileSystem from 'expo-file-system/legacy';
import * as SQLite from 'expo-sqlite';

import { LevantamientoFormData, LevantamientoRecord } from '@/types/levantamiento';
import { createId } from '@/utils/createId';

const DB_NAME = 'levantamiento.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS levantamientos (
          id TEXT PRIMARY KEY NOT NULL,
          nombre_proyecto TEXT NOT NULL,
          fecha TEXT NOT NULL,
          observaciones TEXT NOT NULL,
          foto_uri TEXT,
          pdf_uri TEXT,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);
      return db;
    })();
  }

  return dbPromise;
}

export async function saveLevantamientoDraft(
  formData: LevantamientoFormData,
  existingId?: string,
): Promise<LevantamientoRecord> {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = existingId ?? createId();

  await db.runAsync(
    `INSERT INTO levantamientos (
      id, nombre_proyecto, fecha, observaciones, foto_uri, sync_status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      nombre_proyecto = excluded.nombre_proyecto,
      fecha = excluded.fecha,
      observaciones = excluded.observaciones,
      foto_uri = excluded.foto_uri,
      updated_at = excluded.updated_at`,
    id,
    formData.nombreProyecto,
    formData.fecha,
    formData.observaciones,
    formData.fotoUri ?? null,
    now,
    now,
  );

  const row = await db.getFirstAsync<{
    id: string;
    nombre_proyecto: string;
    fecha: string;
    observaciones: string;
    foto_uri: string | null;
    pdf_uri: string | null;
    sync_status: 'pending' | 'synced';
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM levantamientos WHERE id = ?', id);

  if (!row) {
    throw new Error('No se pudo recuperar el levantamiento guardado.');
  }

  return mapRow(row);
}

export async function attachPdfToLevantamiento(
  id: string,
  pdfUri: string,
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();

  await db.runAsync(
    `UPDATE levantamientos
     SET pdf_uri = ?, updated_at = ?
     WHERE id = ?`,
    pdfUri,
    now,
    id,
  );
}

export async function listPendingLevantamientos(): Promise<LevantamientoRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: string;
    nombre_proyecto: string;
    fecha: string;
    observaciones: string;
    foto_uri: string | null;
    pdf_uri: string | null;
    sync_status: 'pending' | 'synced';
    created_at: string;
    updated_at: string;
  }>(`SELECT * FROM levantamientos WHERE sync_status = 'pending' ORDER BY updated_at DESC`);

  return rows.map(mapRow);
}

function mapRow(row: {
  id: string;
  nombre_proyecto: string;
  fecha: string;
  observaciones: string;
  foto_uri: string | null;
  pdf_uri: string | null;
  sync_status: 'pending' | 'synced';
  created_at: string;
  updated_at: string;
}): LevantamientoRecord {
  return {
    id: row.id,
    nombreProyecto: row.nombre_proyecto,
    fecha: row.fecha,
    observaciones: row.observaciones,
    fotoUri: row.foto_uri ?? undefined,
    pdfUri: row.pdf_uri ?? undefined,
    syncStatus: row.sync_status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function persistPhotoCopy(sourceUri: string): Promise<string> {
  const photosDir = `${FileSystem.documentDirectory}photos/`;
  const dirInfo = await FileSystem.getInfoAsync(photosDir);

  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(photosDir, { intermediates: true });
  }

  const extension = sourceUri.split('.').pop()?.split('?')[0] ?? 'jpg';
  const destination = `${photosDir}${Date.now()}.${extension}`;

  await FileSystem.copyAsync({
    from: sourceUri,
    to: destination,
  });

  return destination;
}
