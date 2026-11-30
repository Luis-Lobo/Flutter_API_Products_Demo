/* eslint-disable class-methods-use-this */
const Product = require('../models/Product');
const AppError = require('../errors/AppError');

class ProductService {
  async getAllProducts() {
    return Product.findAll();
  }

  async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }
    return product;
  }

  async createProduct(productData) {
    if (!productData.name || !productData.price) {
      throw new AppError('Name and price are required.', 400);
    }
    return Product.create(productData);
  }

  async updateProduct(id, productData) {
    await this.getProductById(id);
    return Product.update(id, productData);
  }

  async deleteProduct(id) {
    await this.getProductById(id);
    return Product.delete(id);
  }
}

module.exports = new ProductService();
