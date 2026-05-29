const initSqlJs = require('sql.js');
const fs        = require('fs');
const path      = require('path');

const DB_PATH = path.join(__dirname, '../shop.db');

let db;

function getDb() { return db; }

async function initDb() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, description TEXT,
      price REAL NOT NULL, image TEXT, stock INTEGER DEFAULT 100, category TEXT
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL, total REAL NOT NULL,
      status TEXT DEFAULT 'pending', created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL, product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL, price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  const countRes = db.exec('SELECT COUNT(*) as c FROM products');
  const count    = countRes[0]?.values[0][0] || 0;
  if (count === 0) {
    const products = [
      ['Wireless Headphones','Premium noise-cancelling headphones',79.99,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400','Electronics'],
      ['Mechanical Keyboard','RGB backlit mechanical keyboard',49.99,'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400','Electronics'],
      ['Running Shoes','Lightweight breathable running shoes',59.99,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400','Footwear'],
      ['Leather Backpack','Waterproof 30L backpack',39.99,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400','Accessories'],
      ['Smart Watch','GPS smartwatch 7-day battery',129.99,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400','Electronics'],
      ['Coffee Maker','12-cup programmable coffee maker',34.99,'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400','Kitchen'],
      ['Sunglasses','UV400 polarized sunglasses',24.99,'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400','Accessories'],
      ['Yoga Mat','Non-slip 6mm eco-friendly yoga mat',29.99,'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400','Sports'],
    ];
    products.forEach(p =>
      db.run('INSERT INTO products (name,description,price,image,category) VALUES (?,?,?,?,?)', p)
    );
    save();
  }
}

function save() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// Synchronous helper wrappers matching better-sqlite3 API shape
function prepare(sql) {
  return {
    get: (...params) => {
      const res = db.exec(sql, params);
      if (!res.length || !res[0].values.length) return undefined;
      const cols = res[0].columns;
      const row  = res[0].values[0];
      return Object.fromEntries(cols.map((c, i) => [c, row[i]]));
    },
    all: (...params) => {
      const res = db.exec(sql, params);
      if (!res.length) return [];
      const cols = res[0].columns;
      return res[0].values.map(row => Object.fromEntries(cols.map((c, i) => [c, row[i]])));
    },
    run: (...params) => {
      db.run(sql, params);
      const lastId = db.exec('SELECT last_insert_rowid() as id');
      save();
      return { lastInsertRowid: lastId[0]?.values[0][0] };
    }
  };
}

module.exports = { getDb, initDb, prepare, save };
