import Tooltip from "../Tooltip";

// Мокаем ResizeObserver
const mockObserve = jest.fn();
const mockDisconnect = jest.fn();

// Создаем мок для ResizeObserver
class ResizeObserverMock {
  constructor(callback) {
    this.callback = callback;
    this.observe = mockObserve.mockImplementation((element) => {
      this.element = element;
      // Вызываем колбэк при первом вызове observe
      this.callback([{ target: element }]);
    });
    this.disconnect = mockDisconnect;
    this.unobserve = jest.fn();
  }
}

// Устанавливаем мок для ResizeObserver перед всеми тестами
global.ResizeObserver = ResizeObserverMock;

// Утилита для проверки наличия класса
const hasClass = (element, className) => {
  if (!element || !element.className) return false;
  return element.className.split(' ').includes(className);
};

// Функция для создания тестового элемента с родителем
const createTestElement = () => {
  const parent = document.createElement('div');
  parent.style.position = 'relative';
  
  const element = document.createElement('div');
  element.style.width = '100px';
  element.style.height = '50px';
  element.style.position = 'relative';
  
  parent.appendChild(element);
  document.body.appendChild(parent);
  
  return { element, parent };
};

/**
 * Тесты для класса Tooltip
 * Проверяет функциональность отображения и управления всплывающими подсказками
 */
describe('Tooltip', () => {
  let tooltip;
  let testElement;
  let parentElement;

  // Настройка перед каждым тестом
  beforeEach(() => {
    // Сбрасываем моки перед каждым тестом
    jest.clearAllMocks();
    
    // Создаем тестовый элемент с родителем
    const { element, parent } = createTestElement();
    testElement = element;
    parentElement = parent;
    
    // Создаем экземпляр Tooltip
    tooltip = new Tooltip();
  });

  // Очистка после каждого теста
  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('Конструктор', () => {
    test('должен инициализировать пустой массив tooltips', () => {
      expect(tooltip._tooltips).toBeDefined();
      expect(Array.isArray(tooltip._tooltips)).toBe(true);
      expect(tooltip._tooltips).toHaveLength(0);
    });
  });

  describe('showTooltip', () => {
    test('должен создавать и добавлять подсказку в DOM', () => {
      const message = 'Тестовое сообщение';
      const tooltipId = tooltip.showTooltip(message, testElement);
      
      // Проверяем, что подсказка добавлена в DOM
      const tooltipElement = parentElement.querySelector('.form-error');
      
      expect(tooltipElement).not.toBeNull();
      expect(tooltipElement.textContent).toBe(message);
      expect(tooltip._tooltips).toHaveLength(1);
      expect(tooltip._tooltips[0].id).toBe(tooltipId);
      
      // Проверяем, что ResizeObserver был вызван
      expect(mockObserve).toHaveBeenCalled();
    });

    test('должен устанавливать класс form-error для подсказки', () => {
      tooltip.showTooltip('Тест', testElement);
      const tooltipElement = parentElement.querySelector('.form-error');
      
      // Проверяем наличие класса
      expect(hasClass(tooltipElement, 'form-error')).toBe(true);
    });

    test('должен возвращать уникальный идентификатор для каждой подсказки', () => {
      const id1 = tooltip.showTooltip('Тест 1', testElement);
      const id2 = tooltip.showTooltip('Тест 2', testElement);
      
      expect(id1).not.toBe(id2);
      expect(tooltip._tooltips).toHaveLength(2);
    });
  });

  describe('removeTooltip', () => {
    test('должен удалять подсказку из DOM и останавливать наблюдение', () => {
      const tooltipId = tooltip.showTooltip('Тестовая подсказка', testElement);
      
      // Проверяем, что подсказка создана
      expect(parentElement.querySelector('.form-error')).not.toBeNull();
      
      // Удаляем подсказку
      const result = tooltip.removeTooltip(tooltipId);
      
      // Проверяем, что подсказка удалена
      expect(result).toBe(true);
      expect(parentElement.querySelector('.form-error')).toBeNull();
      expect(tooltip._tooltips).toHaveLength(0);
      
      // Проверяем, что disconnect был вызван
      expect(mockDisconnect).toHaveBeenCalled();
    });

    test('должен выводить предупреждение при попытке удалить несуществующую подсказку', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      
      const result = tooltip.removeTooltip(999);
      
      expect(result).toBe(false);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('Tooltip with id 999 not found')
      );
      consoleWarnSpy.mockRestore();
    });
  });

  describe('removeAllTooltips', () => {
    test('должен удалять все подсказки и останавливать наблюдение', () => {
      // Создаем несколько подсказок
      tooltip.showTooltip('Подсказка 1', testElement);
      const secondElement = document.createElement('div');
      parentElement.appendChild(secondElement);
      tooltip.showTooltip('Подсказка 2', secondElement);
      
      // Проверяем, что подсказки созданы
      expect(tooltip._tooltips).toHaveLength(2);
      
      // Удаляем все подсказки
      tooltip.removeAllTooltips();
      
      // Проверяем, что все подсказки удалены
      expect(parentElement.querySelectorAll('.form-error')).toHaveLength(0);
      expect(tooltip._tooltips).toHaveLength(0);
    });

    test('должен корректно обрабатывать вызов, когда подсказок нет', () => {
      expect(() => tooltip.removeAllTooltips()).not.toThrow();
      expect(tooltip._tooltips).toHaveLength(0);
    });
  });
});
