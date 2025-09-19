const express = require("express");
const router = express.Router();
const { Product, Inventory, Warehouse, Supplier, Sales } = require("../models");

// GET /api/companies/:companyId/alerts/low-stock
router.get("/companies/:companyId/alerts/low-stock", async (req, res) => {
  const companyId = req.params.companyId;

  try {
    // 1. Get all warehouses for this company
    const warehouses = await Warehouse.findAll({ where: { company_id: companyId } });
    if (warehouses.length === 0) {
      return res.json({ alerts: [], total_alerts: 0 });
    }

    let alerts = [];

    for (let warehouse of warehouses) {
      // 2. Get inventory for this warehouse
      const inventories = await Inventory.findAll({ where: { warehouse_id: warehouse.id } });

      for (let inv of inventories) {
        const product = await Product.findByPk(inv.product_id);

        if (!product) continue;

        // Assume each product has a threshold column
        const threshold = product.low_stock_threshold || 10;

        // 3. Check recent sales activity (assume last 30 days)
        const recentSales = await Sales.findOne({
          where: { product_id: product.id, warehouse_id: warehouse.id },
        });

        if (!recentSales) continue; // skip if no sales

        if (inv.quantity < threshold) {
          // 4. Fetch supplier info (assume 1 main supplier per product)
          const supplier = await Supplier.findOne({ where: { id: product.supplier_id } });

          // Days until stockout (naive: divide qty by 1 sale per day)
          const daysUntilStockout = inv.quantity > 0 ? inv.quantity : 0;

          alerts.push({
            product_id: product.id,
            product_name: product.name,
            sku: product.sku,
            warehouse_id: warehouse.id,
            warehouse_name: warehouse.name,
            current_stock: inv.quantity,
            threshold,
            days_until_stockout: daysUntilStockout,
            supplier: supplier
              ? {
                  id: supplier.id,
                  name: supplier.name,
                  contact_email: supplier.contact_email,
                }
              : null,
          });
        }
      }
    }

    res.json({
      alerts,
      total_alerts: alerts.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
