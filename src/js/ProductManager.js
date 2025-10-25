/**
 * Класс для управления списком товаров
 * Обеспечивает CRUD-операции и валидацию данных
 */
class ProductManager {
  /**
   * Создает экземпляр ProductManager
   * @constructor
   */
  constructor() {
    /**
     * @private
     * @type {Array<{id: number, name: string, price: number}>}
     */
    this.products = [];
  }

  /**
   * Добавляет новый товар в список
   * @param {string} name - Название товара
   * @param {number} price - Цена товара
   * @returns {boolean} true если товар успешно добавлен, иначе false
   */
  addProduct(name, price) {
    if (!this.validateProduct(name, price)) {
      return false;
    }
    
    this.products.push({ 
      id: Date.now(), 
      name: name.trim(), 
      price: Number(price) 
    });
    
    return true;
  }

  /**
   * Обновляет существующий товар
   * @param {number} id - ID товара для обновления
   * @param {string} name - Новое название товара
   * @param {number} price - Новая цена товара
   * @returns {boolean} true если товар успешно обновлен, иначе false
   */
  updateProduct(id, name, price) {
    if (!this.validateProduct(name, price)) {
      return false;
    }
    
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      return false;
    }
    
    product.name = name.trim();
    product.price = Number(price);
    return true;
  }

  /**
   * Удаляет товар по ID
   * @param {number} id - ID товара для удаления
   */
  deleteProduct(id) {
    this.products = this.products.filter((p) => p.id !== id);
  }

  /**
   * Возвращает список всех товаров
   * @returns {Array<{id: number, name: string, price: number}>} Копия массива товаров
   */
  getProducts() {
    return [...this.products];
  }

  /**
   * Валидирует данные товара
   * @private
   * @param {string} name - Название товара
   * @param {number} price - Цена товара
   * @returns {boolean} Валидны ли данные товара
   */
  validateProduct(name, price) {
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return false;
    }
    
    const numericPrice = Number(price);
    return !isNaN(numericPrice) && numericPrice > 0;
  }
}

export default ProductManager;
