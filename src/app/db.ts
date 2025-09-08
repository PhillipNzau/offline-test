// src/app/db.ts
import { DBConfig } from 'ngx-indexed-db';

export const dbConfig: DBConfig = {
  name: 'MyAppDB',
  version: 1,
  objectStoresMeta: [
    {
      store: 'uploads',
      storeConfig: { keyPath: 'id', autoIncrement: true },
      storeSchema: [
        { name: 'data', keypath: 'data', options: { unique: false } },
        { name: 'synced', keypath: 'synced', options: { unique: false } },
      ],
    },
  ],
};
