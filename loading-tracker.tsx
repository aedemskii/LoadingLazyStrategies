// Fix: Добавляем export {}, чтобы файл стал модулем и можно было расширять глобальные типы.
export {};

// Определяем глобальный интерфейс для расширения объекта Window
declare global {
  interface Window {
    logLoadingEvent: (message: string) => void;
  }
}

const logContainer = document.getElementById('loading-log');

const log = (message: string) => {
  if (!logContainer) return;
  // Временные метки относительны performance.now(), который начинается с navigationStart
  const elapsedTime = performance.now().toFixed(0);
  const logEntry = document.createElement('div');
  logEntry.innerHTML = `<span>[${elapsedTime.padStart(6, ' ')}мс]</span> ${message}`;
  logContainer.appendChild(logEntry);
  logContainer.scrollTop = logContainer.scrollHeight;
};

// Делаем функцию лога глобально доступной для других скриптов
window.logLoadingEvent = log;


// --- Слушатели событий и наблюдатели ---

// 1. Начальный лог (выполняется, как только скрипт разобран)
log('Трекер инициализирован...');

// 2. DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  log('DOMContentLoaded: HTML разобран, DOM готов.');

  // Используем таймаут, чтобы убедиться, что navigation entry содержит обновленные значения
  setTimeout(() => {
    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navEntry) {
      log(`  - DOM Interactive: ${navEntry.domInteractive.toFixed(0)}мс`);
      log(`  - DOM Content Loaded: ${navEntry.domContentLoadedEventEnd.toFixed(0)}мс`);
    }
  }, 0);
});

// 3. window.load
window.addEventListener('load', () => {
  log('window.load: Все ресурсы загружены.');

  // Логируем финальные тайминги производительности
  const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  if (navEntry) {
    log(`  - Событие Load завершено: ${navEntry.loadEventEnd.toFixed(0)}мс`);
    log(`  - Общая загрузка страницы: <strong>${(navEntry.loadEventEnd - navEntry.startTime).toFixed(0)}мс</strong>`);
  }
});

// 4. PerformanceObserver для таймингов отрисовки (FCP)
try {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name === 'first-contentful-paint') {
        log(`<strong>First Contentful Paint: ${entry.startTime.toFixed(0)}мс</strong>`);
        // Отключаем наблюдатель после логирования FCP, чтобы избежать лишней работы.
        observer.disconnect();
      }
    }
  });

  // Начинаем наблюдение за событиями отрисовки. `buffered: true` гарантирует, что мы получим метрики, произошедшие до запуска этого скрипта.
  observer.observe({ type: 'paint', buffered: true });
} catch (e) {
  console.error('PerformanceObserver не поддерживается этим браузером.');
  log('PerformanceObserver не поддерживается.');
}
