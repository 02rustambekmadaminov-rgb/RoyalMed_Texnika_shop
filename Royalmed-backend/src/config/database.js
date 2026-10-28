import { mkdirSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { initialProducts } from '../../../RoyalMed-frontend/src/data/products.js'

const backendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

export function createDatabase(databasePath = resolve(backendDirectory, 'data', 'royalmed.sqlite')) {
  if (databasePath !== ':memory:') {
    const absolutePath = isAbsolute(databasePath) ? databasePath : resolve(backendDirectory, databasePath)
    mkdirSync(dirname(absolutePath), { recursive: true })
    databasePath = absolutePath
  }

  const database = new DatabaseSync(databasePath)
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    ${databasePath === ':memory:' ? '' : 'PRAGMA journal_mode = WAL;'}

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      price REAL NOT NULL CHECK (price > 0),
      old_price REAL,
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      popularity INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      image TEXT,
      image_alt TEXT NOT NULL DEFAULT '',
      color TEXT NOT NULL DEFAULT 'blue',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_json TEXT NOT NULL,
      items_json TEXT NOT NULL,
      total REAL NOT NULL CHECK (total >= 0),
      status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'confirmed', 'delivering', 'completed')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS telegram_groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chat_id TEXT NOT NULL UNIQUE,
      group_name TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
      created_at TEXT NOT NULL
    );
  `)

  const productCount = database.prepare('SELECT COUNT(*) AS count FROM products').get().count
  if (productCount === 0) {
    const insertProduct = database.prepare(`
      INSERT INTO products (
        id, name, description, category, price, old_price, stock, popularity,
        badge, image, image_alt, color, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const timestamp = new Date().toISOString()
    database.exec('BEGIN')
    try {
      for (const product of initialProducts) {
        insertProduct.run(
          product.id,
          product.name,
          product.description,
          product.category,
          product.price,
          product.oldPrice ?? null,
          product.stock,
          product.popularity ?? 0,
          product.badge ?? null,
          product.image ?? null,
          product.imageAlt ?? product.name,
          product.color ?? 'blue',
          timestamp,
          timestamp,
        )
      }
      database.exec('COMMIT')
    } catch (error) {
      database.exec('ROLLBACK')
      database.close()
      throw error
    }
  }

  return database
}
