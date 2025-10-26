-- Create database
CREATE DATABASE IF NOT EXISTS shoppingmall DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE shoppingmall;

-- Shoppers (customers)
CREATE TABLE IF NOT EXISTS shoppers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(190) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nickname VARCHAR(100) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories (fixed + custom)
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NULL,
  type ENUM('fixed','custom') NOT NULL DEFAULT 'custom',
  UNIQUE KEY uniq_category_name (name)
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  brand VARCHAR(120) DEFAULT '',
  image_url VARCHAR(500) DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product <-> Category mapping (many-to-many)
CREATE TABLE IF NOT EXISTS product_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  category_id INT NOT NULL,
  UNIQUE KEY uniq_pc(product_id, category_id),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Cart items (per shopper)
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES shoppers(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  address VARCHAR(500) DEFAULT '',
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'PLACED',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES shoppers(id) ON DELETE CASCADE
);

-- Order items
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- Seed fixed categories
INSERT INTO categories (id, name, slug, type) VALUES
  (1, '今日特惠', 'deals', 'fixed'),
  (2, '畅销热卖', 'hot', 'fixed'),
  (3, '潮流服饰', 'fashion', 'fixed'),
  (4, '时尚鞋靴', 'shoes', 'fixed'),
  (5, '运动户外', 'outdoors', 'fixed'),
  (6, '美容护肤', 'beauty', 'fixed'),
  (7, '营养保健', 'health', 'fixed'),
  (8, '电子数码', 'digital', 'fixed')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed one admin (username: admin / password: admin123)
-- Password hash uses MD5 without salt (per project requirement)
INSERT INTO admins (username, password_hash, nickname) VALUES
  ('admin', '0192023a7bbd73250516f069df18b500', '超级管理员')
ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), nickname=VALUES(nickname);


