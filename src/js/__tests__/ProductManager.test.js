import ProductManager from "../ProductManager";

/**
 * Набор тестов для класса ProductManager
 * Проверяет функциональность управления товарами, включая CRUD-операции и валидацию
 */
describe("ProductManager", () => {
  let manager;
  let testProduct;

  // Создаем новый экземпляр менеджера перед каждым тестом
  beforeEach(() => {
    manager = new ProductManager();
    testProduct = { name: "Test Product", price: 100 };
  });

  describe("Добавление товара", () => {
    test("должен успешно добавлять товар с валидными данными", () => {
      const result = manager.addProduct(testProduct.name, testProduct.price);
      const products = manager.getProducts();
      
      expect(result).toBe(true);
      expect(products).toHaveLength(1);
      expect(products[0]).toMatchObject({
        name: testProduct.name,
        price: testProduct.price
      });
      expect(products[0].id).toBeDefined();
    });

    describe("не должен добавлять товар с невалидными данными", () => {
      const testCases = [
        { name: "пустое название", nameValue: "", price: 100, message: "при пустом названии" },
        { name: "название не строка", nameValue: 123, price: 100, message: "при нестроковом названии" },
        { name: "отрицательная цена", nameValue: "Product", price: -10, message: "при отрицательной цене" },
        { name: "цена не число", nameValue: "Product", price: "not a number", message: "при нечисловой цене" },
        { name: "цена ноль", nameValue: "Product", price: 0, message: "при нулевой цене" }
      ];

      test.each(testCases)("$name", ({ nameValue, price, message }) => {
        const initialCount = manager.getProducts().length;
        const result = manager.addProduct(nameValue, price);
        
        expect(result).toBe(false);
        expect(manager.getProducts()).toHaveLength(initialCount);
      });
    });
  });

  describe("Обновление товара", () => {
    let productId;
    
    beforeEach(() => {
      manager.addProduct(testProduct.name, testProduct.price);
      productId = manager.getProducts()[0].id;
    });

    test("должен успешно обновлять существующий товар", () => {
      const updatedData = { name: "Updated Product", price: 200 };
      const result = manager.updateProduct(productId, updatedData.name, updatedData.price);
      const updatedProduct = manager.getProducts()[0];
      
      expect(result).toBe(true);
      expect(updatedProduct).toMatchObject(updatedData);
    });

    describe("не должен обновлять товар при невалидных данных", () => {
      const testCases = [
        { name: "пустое название", nameValue: "", price: 200, message: "при пустом названии" },
        { name: "отрицательная цена", nameValue: "Product", price: -10, message: "при отрицательной цене" },
        { name: "цена не число", nameValue: "Product", price: "not a number", message: "при нечисловой цене" }
      ];

      test.each(testCases)("$name", ({ nameValue, price }) => {
        const originalProduct = { ...manager.getProducts()[0] };
        const result = manager.updateProduct(productId, nameValue, price);
        
        expect(result).toBe(false);
        expect(manager.getProducts()[0]).toEqual(originalProduct);
      });
    });

    test("должен возвращать false при попытке обновить несуществующий товар", () => {
      const nonExistentId = 999;
      const result = manager.updateProduct(nonExistentId, "New Name", 100);
      
      expect(result).toBe(false);
    });
  });

  describe("Удаление товара", () => {
    let productId;
    
    beforeEach(() => {
      manager.addProduct(testProduct.name, testProduct.price);
      productId = manager.getProducts()[0].id;
    });

    test("должен успешно удалять существующий товар", () => {
      manager.deleteProduct(productId);
      
      expect(manager.getProducts()).toHaveLength(0);
    });

    test("не должен выбрасывать ошибку при удалении несуществующего товара", () => {
      const nonExistentId = 999;
      
      expect(() => manager.deleteProduct(nonExistentId)).not.toThrow();
      expect(manager.getProducts()).toHaveLength(1);
    });
  });

  describe("Получение списка товаров", () => {
    test("должен возвращать пустой массив при отсутствии товаров", () => {
      expect(manager.getProducts()).toEqual([]);
    });

    test("должен возвращать копию массива товаров", () => {
      manager.addProduct(testProduct.name, testProduct.price);
      const products = manager.getProducts();
      
      expect(products).toHaveLength(1);
      
      // Проверяем, что возвращается копия массива
      products.push({ id: 999, name: "New Product", price: 200 });
      expect(manager.getProducts()).toHaveLength(1);
    });
  });
});
