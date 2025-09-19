StockFlow – Backend Intern Assessment

# Part 1: Code Review & Debugging

Issues and Impact Identified
1. No Input Validation – The code doesn’t check if required fields like `name`, `sku`, or `price` are provided. API will break if some fields are missing.
2. Duplicate SKUs Allowed – There is no check to make sure each SKU is unique. Same product can be created multiple times, causing confusion.
3. Product Tied to One Warehouse – Product table includes `warehouse_id`, but products can exist in multiple warehouses. So business can’t manage products across multiple warehouses.
4. Multiple Commits (Not Atomic) – Code commits product first, then inventory. If inventory insert fails, product remains without stock.  
5. No Error Handling – If something goes wrong with the database, the API just crashes.  
  
# Part 2 – Database Design

Gaps / Questions to Ask Product Team

1. Users & Permissions - Do different roles (admin, staff) exist for a company?  
2. Supplier per Company - Can the same supplier provide products to multiple companies?  
3. Low Stock Threshold - Is it stored per product, per warehouse, or globally?  
4. Units of Measurement - Do we need to track "kg, liters, pieces" etc.?  

Assumptions

- One supplier can supply many products, and a product can have many suppliers.  
- Every company manages its own warehouses, but products are global.  
- Inventory history is never updated/deleted.  

# Part 3 – Low Stock Alerts API

Edge Cases Considered

1. No warehouses - returns empty list
2. No sales - product skipped.
3. No supplier linked - supplier is null.
4. Zero or negative stock - days until stockout = 0.

Assumptions

- Product has a column low_stock_threshold.
- Sales table exists with product + warehouse info.
- Each product has one main supplier (supplier_id on Product).