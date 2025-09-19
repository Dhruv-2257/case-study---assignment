const express = require('express');
const router = express.Router();
const { Product, Inventory, sequelize } = require('../models');

// Create product API
router.post('/products', async (req, res) => {
  const { name, sku, price, warehouse_id, initial_quantity = 0 } = req.body;

  // 1. Input validation
  if (!name || !sku || !price || !warehouse_id) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const transaction = await sequelize.transaction();
  try {
    // 2. Check for duplicate SKU
    const existing = await Product.findOne({ where: { sku } });
    if (existing) {
      await transaction.rollback();
      return res.status(400).json({ error: 'SKU must be unique' });
    }

    // 3. Create product
    const product = await Product.create({ name, sku, price }, { transaction });

    // 4. Create inventory entry
    const inventory = await Inventory.create(
      {
        product_id: product.id,
        warehouse_id,
        quantity: initial_quantity
      },
      { transaction }
    );

    // 5. Commit transaction
    await transaction.commit();

    res.status(201).json({
      message: 'Product created successfully',
      product: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        price: product.price,
        inventories: [
          {
            warehouse_id: inventory.warehouse_id,
            quantity: inventory.quantity
          }
        ]
      }
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
