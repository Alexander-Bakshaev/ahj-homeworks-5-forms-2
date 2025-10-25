import ProductView from "../ProductView";
import ProductManager from "../ProductManager";
import Tooltip from "../Tooltip";

// Мокаем зависимости
jest.mock("../ProductManager");
jest.mock("../Tooltip");

describe("ProductView", () => {
  let productView;
  let mockProductManager;
  let mockTooltip;

  // Настройка перед каждым тестом
  beforeEach(() => {
    // Создаем моки
    mockProductManager = {
      getProducts: jest.fn(() => []),
      addProduct: jest.fn(),
      updateProduct: jest.fn(),
      deleteProduct: jest.fn(),
      validateProduct: jest.fn()
    };
    
    mockTooltip = {
      showTooltip: jest.fn(() => "tooltip-id"),
      removeTooltip: jest.fn(),
      removeAllTooltips: jest.fn()
    };

    // Настраиваем мок для ProductManager и Tooltip
    ProductManager.mockImplementation(() => mockProductManager);
    Tooltip.mockImplementation(() => mockTooltip);

    // Создаем тестовый DOM
    document.body.innerHTML = `
      <div id="app">
        <div id="product-table-body"></div>
        <div id="modal" style="display: none;">
          <input id="product-name" />
          <input id="product-price" type="number" />
          <button id="save-product">Сохранить</button>
          <button id="cancel-product">Отмена</button>
        </div>
        <button id="add-product">Добавить товар</button>
      </div>
    `;

    // Сбрасываем вызовы моков перед каждым тестом
    jest.clearAllMocks();
    
    // Создаем экземпляр ProductView
    productView = new ProductView(mockProductManager);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Инициализация", () => {
    test("должен создавать экземпляр ProductView", () => {
      // Проверяем, что экземпляр создан
      expect(productView).toBeInstanceOf(ProductView);
      
      // Проверяем, что ProductManager не создавался заново, так как мы передали мок
      expect(ProductManager).not.toHaveBeenCalled();
      
      // Проверяем, что Tooltip был создан
      expect(Tooltip).toHaveBeenCalledTimes(1);
    });

    test("должен загружать существующие товары при инициализации", () => {
      const testProducts = [
        { id: 1, name: "Тестовый товар", price: 100 }
      ];
      mockProductManager.getProducts.mockReturnValue(testProducts);
      
      productView = new ProductView(mockProductManager);
      
      expect(mockProductManager.getProducts).toHaveBeenCalled();
      const rows = document.querySelectorAll('#product-table-body tr');
      expect(rows).toHaveLength(1);
    });
  });

  describe("Работа с модальным окном", () => {
    test("должен показывать модальное окно при добавлении товара", () => {
      const addButton = document.getElementById('add-product');
      addButton.click();
      
      const modal = document.getElementById('modal');
      expect(modal.style.display).toBe('flex');
    });

    test("должен скрывать модальное окно при отмене", () => {
      const modal = document.getElementById('modal');
      const cancelButton = document.getElementById('cancel-product');
      
      // Показываем модальное окно
      productView.showModal();
      expect(modal.style.display).toBe('flex');
      
      // Нажимаем отмену
      cancelButton.click();
      expect(modal.style.display).toBe('none');
    });
  });

  describe("Сохранение товара", () => {
    beforeEach(() => {
      // Настраиваем мок для успешной валидации
      mockProductManager.validateProduct.mockReturnValue(true);
    });

    test("должен добавлять новый товар при валидных данных", () => {
      const nameInput = document.getElementById('product-name');
      const priceInput = document.getElementById('product-price');
      
      // Заполняем форму
      nameInput.value = "Новый товар";
      priceInput.value = "200";
      
      // Имитируем нажатие кнопки сохранения
      const saveButton = document.getElementById('save-product');
      saveButton.click();
      
      expect(mockProductManager.addProduct).toHaveBeenCalledWith("Новый товар", 200);
      expect(mockProductManager.updateProduct).not.toHaveBeenCalled();
    });

    test("должен обновлять существующий товар", () => {
      // Устанавливаем режим редактирования
      productView.currentEditingProductId = 1;
      
      // Заполняем форму
      document.getElementById('product-name').value = "Обновленный товар";
      document.getElementById('product-price').value = "300";
      
      // Имитируем нажатие кнопки сохранения
      document.getElementById('save-product').click();
      
      expect(mockProductManager.updateProduct).toHaveBeenCalledWith(1, "Обновленный товар", 300);
      expect(mockProductManager.addProduct).not.toHaveBeenCalled();
    });

    test("не должен сохранять при невалидных данных", () => {
      // Настраиваем мок для неудачной валидации
      mockProductManager.validateProduct.mockReturnValue(false);
      
      // Заполняем форму невалидными данными
      document.getElementById('product-name').value = "";
      document.getElementById('product-price').value = "-100";
      
      // Имитируем нажатие кнопки сохранения
      document.getElementById('save-product').click();
      
      expect(mockProductManager.addProduct).not.toHaveBeenCalled();
      expect(mockTooltip.showTooltip).toHaveBeenCalled();
    });
  });

  describe("Удаление товара", () => {
    test("должен удалять товар при нажатии на кнопку удаления", () => {
      // Создаем тестовые данные
      const testProducts = [
        { id: 1, name: "Тестовый товар", price: 100 }
      ];
      mockProductManager.getProducts.mockReturnValue(testProducts);
      
      // Рендерим товары
      productView.renderProducts();
      
      // Находим и нажимаем кнопку удаления
      const deleteButton = document.querySelector('.delete-btn');
      deleteButton.click();
      
      expect(mockProductManager.deleteProduct).toHaveBeenCalledWith(1);
    });
  });
});
