/**
 * Класс для управления всплывающими подсказками (tooltips)
 * Обеспечивает создание, отображение и удаление подсказок с автоматическим позиционированием
 */
class Tooltip {
  /**
   * Создает экземпляр Tooltip
   * @constructor
   */
  constructor() {
    /**
     * @private
     * @type {Array<{id: number, element: HTMLElement, resizeObserver: ResizeObserver}>}
     */
    this._tooltips = [];
  }

  /**
   * Показывает всплывающую подсказку рядом с указанным элементом
   * @param {string} message - Текст подсказки
   * @param {HTMLElement} element - Элемент, рядом с которым отображается подсказка
   * @returns {number} Уникальный идентификатор созданной подсказки
   */
  showTooltip(message, element) {
    // Создаем элемент подсказки
    const tooltipElement = document.createElement("div");
    tooltipElement.classList.add("form-error");
    tooltipElement.textContent = message;
    
    // Добавляем подсказку в DOM
    const parentElement = element.parentElement;
    parentElement.style.position = "relative";
    parentElement.appendChild(tooltipElement);

    // Функция для обновления позиции подсказки
    const updateTooltipPosition = () => {
      tooltipElement.style.position = "absolute";
      tooltipElement.style.left = `${element.offsetLeft}px`;
      tooltipElement.style.top = `${element.offsetTop + element.offsetHeight + 5}px`;
    };

    // Наблюдаем за изменениями размера элемента
    const resizeObserver = new ResizeObserver(updateTooltipPosition);
    resizeObserver.observe(element);

    // Сохраняем информацию о подсказке
    const id = performance.now();
    this._tooltips.push({
      id,
      element: tooltipElement,
      resizeObserver,
    });

    // Устанавливаем начальную позицию
    updateTooltipPosition();
    return id;
  }

  /**
   * Удаляет всплывающую подсказку по идентификатору
   * @param {number} id - Идентификатор подсказки для удаления
   */
  removeTooltip(id) {
    const tooltipIndex = this._tooltips.findIndex((t) => t.id === id);
    
    if (tooltipIndex === -1) {
      console.warn(`Tooltip with id ${id} not found.`);
      return;
    }

    // Удаляем подсказку из DOM и отключаем observer
    const { element, resizeObserver } = this._tooltips[tooltipIndex];
    element.remove();
    resizeObserver.disconnect();
    
    // Удаляем подсказку из массива
    this._tooltips.splice(tooltipIndex, 1);
  }

  /**
   * Удаляет все всплывающие подсказки
   */
  removeAllTooltips() {
    this._tooltips.forEach(({ element, resizeObserver }) => {
      element.remove();
      resizeObserver.disconnect();
    });
    this._tooltips = [];
  }
}

export default Tooltip;
