import { Injectable } from '@angular/core';
import { NgxIndexedDBService, provideIndexedDb } from 'ngx-indexed-db';
import { dbConfig } from './db';

@Injectable({ providedIn: 'root' })
export class DataService {
  constructor(private db: NgxIndexedDBService) {}

  saveOffline(data: any) {
    return this.db.add('uploads', { data, synced: false });
  }

  getUnsynced() {
    return this.db.getAll('uploads');
  }

  markAsSynced(id: number) {
    return this.db.update('uploads', { id, synced: true });
  }

  getAllUploads() {
    return this.db.getAll('uploads');
  }
}

// ✅ Correct function from latest ngx-indexed-db
export const provideDataStorage = provideIndexedDb(dbConfig);
