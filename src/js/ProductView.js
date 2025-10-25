import Tooltip from './Tooltip';

/**
 * Класс для отображения и управления интерфейсом товаров
 * Обрабатывает взаимодействие пользователя с DOM и отображение данных
 */
class ProductView {
  /**
   * Создает экземпляр ProductView
   * @param {ProductManager} manager - менеджер товаров для управления данными
   */
  constructor(manager) {
    this.manager = manager;
    this.container = document.createElement("div");
    this.container.className = "product-container";
    this.tooltip = new Tooltip();

    // Состояние редактирования
    this.currentEditingProductId = null;
    this.nameErrorId = null;
    this.priceErrorId = null;

    this.render();
  }

  /**
   * DOM селекторы для элементов интерфейса
   */
  static get DOM_SELECTORS() {
    return {
      APP_CONTAINER: 'app',
      MODAL: 'modal',
      PRODUCT_NAME_INPUT: 'product-name',
      PRODUCT_PRICE_INPUT: 'product-price',
      PRODUCT_TABLE_BODY: 'product-table-body',
      ADD_PRODUCT_BUTTON: 'add-product',
      SAVE_PRODUCT_BUTTON: 'save-product',
      CANCEL_PRODUCT_BUTTON: 'cancel-product',
    };
  }

  /**
   * Рендерит основной интерфейс приложения
   */
  render() {
    this.container.innerHTML = `
      <div class="product-list">
        <table>
          <thead>
            <tr>
              <th>Название</th>
              <th>Стоимость</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody id="${ProductView.DOM_SELECTORS.PRODUCT_TABLE_BODY}"></tbody>
        </table>
      </div>
    `;
    document.getElementById(ProductView.DOM_SELECTORS.APP_CONTAINER).appendChild(this.container);
    this.bindEvents();
    this.renderProducts();
  }

  /**
   * Привязывает обработчики событий к DOM элементам
   */
  bindEvents() {
    const selectors = ProductView.DOM_SELECTORS;

    document
      .getElementById(selectors.ADD_PRODUCT_BUTTON)
      .addEventListener("click", () => this.showModal());

    document
      .getElementById(selectors.SAVE_PRODUCT_BUTTON)
      .addEventListener("click", () => this.saveProduct());

    document
      .getElementById(selectors.CANCEL_PRODUCT_BUTTON)
      .addEventListener("click", () => this.hideModal());

    document.getElementById(selectors.MODAL).addEventListener("click", (e) => {
      if (e.target === document.getElementById(selectors.MODAL)) {
        this.hideModal();
      }
    });
  }

  /**
   * Отображает модальное окно для добавления/редактирования товара
   * @param {Object|null} product - Товар для редактирования или null для добавления
   */
  showModal(product = null) {
    const selectors = ProductView.DOM_SELECTORS;
    const modal = document.getElementById(selectors.MODAL);
    const nameInput = document.getElementById(selectors.PRODUCT_NAME_INPUT);
    const priceInput = document.getElementById(selectors.PRODUCT_PRICE_INPUT);

    this.tooltip.removeAllTooltips();
    if (product) {
      nameInput.value = product.name;
      priceInput.value = product.price;
    } else {
      nameInput.value = "";
      priceInput.value = "";
    }
    modal.style.display = "flex";
  }

  /**
   * Скрывает модальное окно и очищает состояние редактирования
   */
  hideModal() {
    const selectors = ProductView.DOM_SELECTORS;
    const modal = document.getElementById(selectors.MODAL);

    // Сбрасываем состояние редактирования
    this.currentEditingProductId = null;
    modal.style.display = "none";

    // Удаляем сообщения об ошибках
    if (this.nameErrorId) {
      this.tooltip.removeTooltip(this.nameErrorId);
      this.nameErrorId = null;
    }
    if (this.priceErrorId) {
      this.tooltip.removeTooltip(this.priceErrorId);
      this.priceErrorId = null;
    }
  }

  /**
   * Сохраняет товар (добавляет или обновляет)
   * Выполняет валидацию и обновляет отображение списка товаров
   */
  saveProduct() {
    const selectors = ProductView.DOM_SELECTORS;
    const nameInput = document.getElementById(selectors.PRODUCT_NAME_INPUT);
    const priceInput = document.getElementById(selectors.PRODUCT_PRICE_INPUT);

    const name = nameInput.value;
    const price = parseFloat(priceInput.value);

    // Удаляем предыдущие сообщения об ошибках
    if (this.nameErrorId) {
      this.tooltip.removeTooltip(this.nameErrorId);
      this.nameErrorId = null;
    }
    if (this.priceErrorId) {
      this.tooltip.removeTooltip(this.priceErrorId);
      this.priceErrorId = null;
    }

    // Валидация и отображение ошибок
    if (!this.manager.validateProduct(name, price)) {
      if (!name || typeof name !== "string" || name.trim() === "") {
        this.nameErrorId = this.tooltip.showTooltip(
          "Название обязательно",
          nameInput,
        );
      }
      if (isNaN(price) || price <= 0) {
        this.priceErrorId = this.tooltip.showTooltip(
          "Стоимость должна быть числом больше 0",
          priceInput,
        );
      }
      return;
    }

    // Сохраняем товар
    if (this.currentEditingProductId) {
      this.manager.updateProduct(this.currentEditingProductId, name, price);
    } else {
      this.manager.addProduct(name, price);
    }

    this.hideModal();
    this.renderProducts();
  }

  /**
   * Рендерит список товаров в таблицу
   * Полностью перестраивает DOM на основе данных из ProductManager
   */
  renderProducts() {
    const selectors = ProductView.DOM_SELECTORS;
    const tbody = document.getElementById(selectors.PRODUCT_TABLE_BODY);
    tbody.innerHTML = "";

    this.manager.getProducts().forEach((product) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${product.name}</td>
        <td>${product.price.toLocaleString()}</td>
        <td>
          <button class="edit-btn" data-id="${product.id}">✎</button>
          <button class="delete-btn" data-id="${product.id}">✕</button>
        </td>
      `;

      // Обработчик редактирования
      row.querySelector(".edit-btn").addEventListener("click", () => {
        this.currentEditingProductId = product.id;
        this.showModal(product);
      });

      // Обработчик удаления
      row.querySelector(".delete-btn").addEventListener("click", () => {
        this.manager.deleteProduct(product.id);
        this.renderProducts();
      });

      tbody.appendChild(row);
    });
  }
}

export default ProductView;
