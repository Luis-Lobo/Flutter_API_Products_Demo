/* eslint-disable class-methods-use-this */
const Product = require('../models/Product');

class ProductService {
  async getAllProducts() {
    return Product.findAll();
  }

  async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }
    return product;
  }

  async createProduct(productData) {
    if (!productData.name || !productData.price) {
      throw new Error('Name and price are required');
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
