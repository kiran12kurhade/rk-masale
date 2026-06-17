// [kiran] Spice Products CRUD routes with public fetch and admin authorization guards
import express from 'express';
import Product from '../models/Product.js';
import verifyAdminToken from '../middleware/auth.js';

const router = express.Router();

// GET /api/products (Public) - Retrieve catalog with search and category filtering
router.get('/', async (req, res) => {
  const { category, search } = req.query;
  const filter = {};

  if (category) {
    filter.category = category;
  }

  if (search) {
    filter.name = { $regex: search, $options: 'i' }; // Case-insensitive matching
  }

  try {
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Fetch products error:', error);
    res.status(500).json({ message: 'Server error retrieving products' });
  }
});

// GET /api/products/:id (Public) - Fetch a single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Fetch product detail error:', error);
    res.status(500).json({ message: 'Server error retrieving product detail' });
  }
});

// POST /api/products (Admin Only) - Create a new spice product
router.post('/', verifyAdminToken, async (req, res) => {
  const { name, description, category, image, basePrice, weightOptions, inStock } = req.body;

  if (!name || !category || !image || basePrice === undefined) {
    return res.status(400).json({ message: 'Name, category, image, and base price are required' });
  }

  try {
    const newProduct = new Product({
      name,
      description,
      category,
      image,
      basePrice,
      weightOptions: weightOptions || [],
      inStock: inStock !== undefined ? inStock : true
    });

    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error creating product' });
  }
});

// PUT /api/products/:id (Admin Only) - Update product details
router.put('/:id', verifyAdminToken, async (req, res) => {
  const { name, description, category, image, basePrice, weightOptions, inStock } = req.body;

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = image;
    if (basePrice !== undefined) product.basePrice = basePrice;
    if (weightOptions !== undefined) product.weightOptions = weightOptions;
    if (inStock !== undefined) product.inStock = inStock;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error updating product' });
  }
});

// DELETE /api/products/:id (Admin Only) - Delete a product from catalog
router.delete('/:id', verifyAdminToken, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product successfully deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error deleting product' });
  }
});

export default router;
