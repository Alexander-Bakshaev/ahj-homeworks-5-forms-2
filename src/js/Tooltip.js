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
    if (!element || !(element instanceof HTMLElement)) {
      console.error('Invalid element provided to showTooltip');
      return -1;
    }

    // Создаем элемент подсказки
    const tooltipElement = document.createElement("div");
    tooltipElement.className = "form-error";
    tooltipElement.textContent = message;
    tooltipElement.style.position = "absolute";
    tooltipElement.style.left = "0";
    tooltipElement.style.top = "0";
    
    // Добавляем подсказку в DOM
    const parentElement = element.parentElement || document.body;
    
    if (parentElement) {
      parentElement.style.position = parentElement.style.position || "relative";
      parentElement.appendChild(tooltipElement);
    } else {
      document.body.appendChild(tooltipElement);
    }

    // Функция для обновления позиции подсказки
    const updateTooltipPosition = () => {
      if (!element.offsetParent) return;
      
      const rect = element.getBoundingClientRect();
      const parentRect = parentElement.getBoundingClientRect();
      
      tooltipElement.style.left = `${rect.left - parentRect.left}px`;
      tooltipElement.style.top = `${rect.bottom - parentRect.top + 5}px`;
    };

    // Используем ResizeObserver, если доступен
    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      try {
        resizeObserver = new ResizeObserver(updateTooltipPosition);
        resizeObserver.observe(element);
      } catch (e) {
        console.warn('ResizeObserver not supported', e);
      }
    }

    // Сохраняем информацию о подсказке
    const id = Date.now() + Math.random();
    this._tooltips.push({
      id,
      element: tooltipElement,
      resizeObserver,
      parentElement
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
      return false;
    }

    // Удаляем подсказку из DOM и отключаем observer
    const { element, resizeObserver, parentElement } = this._tooltips[tooltipIndex];
    
    try {
      if (element && element.parentNode) {
        element.parentNode.removeChild(element);
      } else if (element) {
        element.remove();
      }
      
      if (resizeObserver && typeof resizeObserver.disconnect === 'function') {
        resizeObserver.disconnect();
      }
      
      // Восстанавливаем оригинальное позиционирование родителя, если это необходимо
      if (parentElement && parentElement.style) {
        const hasOtherTooltips = this._tooltips.some((t, idx) => 
          idx !== tooltipIndex && t.parentElement === parentElement
        );
        
        if (!hasOtherTooltips) {
          parentElement.style.position = '';
        }
      }
      
      // Удаляем подсказку из массива
      this._tooltips.splice(tooltipIndex, 1);
      return true;
    } catch (error) {
      console.error('Error removing tooltip:', error);
      return false;
    }
  }

  /**
   * Удаляет все всплывающие подсказки
   */
  removeAllTooltips() {
    // Создаем копию массива, чтобы избежать проблем с изменением во время итерации
    const tooltips = [...this._tooltips];
    
    tooltips.forEach(({ id }) => {
      this.removeTooltip(id);
    });
    
    this._tooltips = [];
  }
}

export default Tooltip;
