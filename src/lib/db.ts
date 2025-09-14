'use client';
import { type DBSchema, type IDBPDatabase, openDB } from 'idb';

interface Doc {
  id: string;
  folderId: string | null;
  name: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Folder {
  id: string;
  parentId: string | null;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

interface MyDb extends DBSchema {
  documents: {
    key: string;
    value: Doc;
    indexes: { 'by-folder': string };
  };
  folders: {
    key: string;
    value: Folder;
    indexes: { 'by-parent': string };
  };
}


let dbPromise: Promise<IDBPDatabase<MyDb>> | null = null;

function getDbPromise() {
    if (typeof window === 'undefined') {
        return null;
    }
    if (!dbPromise) {
        dbPromise = openDB<MyDb>('markdown-editor-db', 3, {
            upgrade(db, oldVersion, newVersion, tx) {
                if (oldVersion < 1) {
                    const docStore = db.createObjectStore('documents', {
                        keyPath: 'id',
                    });
                    docStore.createIndex('by-folder', 'folderId');

                    const folderStore = db.createObjectStore('folders', {
                        keyPath: 'id',
                    });
                    folderStore.createIndex('by-parent', 'parentId');
                }

                if (oldVersion < 3) {
                    const folderStore = tx.objectStore('folders');
                    const docStore = tx.objectStore('documents');
                    const gettingStartedFolderId = 'getting-started-folder-id';
                    folderStore.put({
                        id: gettingStartedFolderId,
                        parentId: '',
                        name: 'Getting Started',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    });

                    docStore.put({
                        id: 'welcome-document-id',
                        folderId: gettingStartedFolderId,
                        name: 'Welcome',
                        content: '# Welcome to your new Markdown editor!',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    });
                }
            },
        });
    }
    return dbPromise;
}

// Document CRUD operations
export async function getDocuments(folderId: string | null) {
  const db = getDbPromise();
  if (!db) return [];
  const awaitedDb = await db;
  return awaitedDb.getAllFromIndex('documents', 'by-folder', folderId || '');
}

export async function getDocument(id: string) {
  const db = getDbPromise();
  console.log("🚀 ~ getDocument ~ db:", db)
  if (!db) return undefined;
  const awaitedDb = await db;
  return awaitedDb.get('documents', id);
}

export async function addDocument(doc: Omit<Doc, 'id' | 'createdAt' | 'updatedAt'>) {
  const db = getDbPromise();
  if (!db) return doc as any; // Should not happen on server
  const awaitedDb = await db;
  const newDoc = {
    ...doc,
    id: crypto.randomUUID(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  await awaitedDb.add('documents', newDoc);
  return newDoc;
}

export async function updateDocument(doc: Pick<Doc, 'id'> & Partial<Doc>) {
    const db = getDbPromise();
    if (!db) return undefined;
    const awaitedDb = await db;
    const tx = awaitedDb.transaction('documents', 'readwrite');
    const store = tx.objectStore('documents');
    const existingDoc = await store.get(doc.id);
    if (existingDoc) {
        const updatedDoc = { ...existingDoc, ...doc, updatedAt: new Date() };
        await store.put(updatedDoc);
        return updatedDoc;
    }
    await tx.done;
}

export async function deleteDocument(id: string) {
  const db = getDbPromise();
  if (!db) return;
  const awaitedDb = await db;
  return awaitedDb.delete('documents', id);
}

// Folder CRUD operations
export async function getFolders(parentId: string | null) {
    const db = getDbPromise();
    if (!db) return [];
    const awaitedDb = await db;
    return awaitedDb.getAllFromIndex('folders', 'by-parent', parentId || '');
}

export async function addFolder(folder: Omit<Folder, 'id' | 'createdAt' | 'updatedAt'>) {
    const db = getDbPromise();
    if (!db) return folder as any;
    const awaitedDb = await db;
    const newFolder = {
        ...folder,
        id: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    await awaitedDb.add('folders', newFolder);
    return newFolder;
}

export async function updateFolder(folder: Pick<Folder, 'id'> & Partial<Folder>) {
    const db = getDbPromise();
    if (!db) return undefined;
    const awaitedDb = await db;
    const tx = awaitedDb.transaction('folders', 'readwrite');
    const store = tx.objectStore('folders');
    const existingFolder = await store.get(folder.id);
    if (existingFolder) {
        const updatedFolder = { ...existingFolder, ...folder, updatedAt: new Date() };
        await store.put(updatedFolder);
        return updatedFolder;
    }
    await tx.done;
}

export async function deleteFolder(id: string) {
    const db = getDbPromise();
    if (!db) return;
    const awaitedDb = await db;
    return awaitedDb.delete('folders', id);
}
