-- Companies table
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- Warehouses (each belongs to a company)
CREATE TABLE warehouses (
    id SERIAL PRIMARY KEY,
    company_id INT NOT NULL REFERENCES companies(id),
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255)
);

-- Products (global, can exist in multiple warehouses)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    is_bundle BOOLEAN DEFAULT FALSE
);

-- Inventory (product stored in a warehouse with quantity)
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id),
    warehouse_id INT NOT NULL REFERENCES warehouses(id),
    quantity INT NOT NULL DEFAULT 0,
    UNIQUE (product_id, warehouse_id)
);

-- Track inventory changes (history)
CREATE TABLE inventory_history (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES products(id),
    warehouse_id INT NOT NULL REFERENCES warehouses(id),
    change_qty INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suppliers (provides products to companies)
CREATE TABLE suppliers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255)
);

-- Supplier-Product relationship (many-to-many)
CREATE TABLE supplier_products (
    id SERIAL PRIMARY KEY,
    supplier_id INT NOT NULL REFERENCES suppliers(id),
    product_id INT NOT NULL REFERENCES products(id),
    UNIQUE (supplier_id, product_id)
);

-- Bundles (products that contain other products)
CREATE TABLE product_bundles (
    id SERIAL PRIMARY KEY,
    bundle_id INT NOT NULL REFERENCES products(id),
    component_id INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL,
    UNIQUE (bundle_id, component_id)
);
