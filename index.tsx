// Fix: Добавляем export {}, чтобы файл стал модулем и можно было расширять глобальные типы.
export {};

declare global {
  interface Window {
    logLoadingEvent: (message: string) => void;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const logImage = (id: string | undefined, state: string, src?: string | null) => {
    if (!id || !window.logLoadingEvent) return;
    const details = src ? ` (${src.split('my-images')[1]})` : '';
    const message = `Изображение '${id}': ${state}${details}`;
    window.logLoadingEvent(message);
  };

  const allImageContainers = document.querySelectorAll<HTMLElement>('.image-container');

  // Утилита для обновления текста статуса
  const updateStatus = (container: HTMLElement | null, text: string, isLoaded = false) => {
    if (!container) return;
    const statusEl = container.querySelector('.status');
    if (statusEl) {
      statusEl.textContent = text;
      if (isLoaded) {
        statusEl.classList.add('loaded');
        statusEl.classList.remove('loading');
      } else {
        statusEl.classList.remove('loaded');
        statusEl.classList.add('loading');
      }
    }
  };

  // 1. Трекер для обычной (eager) и нативной отложенной загрузки
  allImageContainers.forEach(container => {
    // Этот селектор правильно выбирает eager и native-lazy изображения при начальной загрузке.
    const img = container.querySelector<HTMLImageElement>('img:not([data-src]):not(.placeholder-img)');
    const imageId = container.dataset.imageId;
    if (img) {
      const src = img.src;
      logImage(imageId, 'Обнаружено в DOM');

      if (img.complete) {
        updateStatus(container, `Загружено! (из кэша) [${src.split('my-images')[1]}]`, true);
        logImage(imageId, 'Загружено (из кеша)', src);
      } else {
        updateStatus(container, `Загрузка... [${src.split('my-images')[1]}]`);
        logImage(imageId, 'Загрузка началась', src);
        img.addEventListener('load', () => {
          updateStatus(container, `Загружено! [${src.split('my-images')[1]}]`, true);
          logImage(imageId, 'Загружено', src);
        });
      }
    }
  });

  // 2. "шакальная" картинка без Intersection Observer
  const placeholderContainers = document.querySelectorAll<HTMLElement>('.placeholder-container');
  placeholderContainers.forEach(container => {
    const placeholderImg = container.querySelector<HTMLImageElement>('.placeholder-img');
    const fullSrc = container.dataset.fullSrc;
    const imageId = container.dataset.imageId;

    if (!placeholderImg || !fullSrc) return;

    logImage(imageId, 'Плейсхолдер видим');

    const fullImage = new Image();
    fullImage.src = fullSrc;

    updateStatus(container, `Загрузка основного изображения... [${fullSrc.split('my-images')[1]}]`);
    logImage(imageId, 'Загрузка полного разрешения началась', fullSrc);

    fullImage.addEventListener('load', () => {
      // TODO: избежать создания новых html-элементов
      const newImg = document.createElement('img');
      newImg.src = fullSrc;
      newImg.alt = placeholderImg.alt;
      newImg.width = placeholderImg.width;
      newImg.height = placeholderImg.height;
      newImg.className = 'full-res-img';

      container.appendChild(newImg);

      setTimeout(() => {
        placeholderImg.classList.add('hidden');
        newImg.classList.add('visible');
        updateStatus(container, `Загружено! [${fullSrc.split('my-images')[1]}]`, true);
        logImage(imageId, 'Полное разрешение загружено', fullSrc);
      }, 50);
    });
  });


  // 3. Ленивая загрузка с Intersection Observer
  const lazyImages = document.querySelectorAll('img[data-src]');
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement;
        const container = img.closest<HTMLElement>('.image-container');
        const src = img.getAttribute('data-src');
        const imageId = container?.dataset.imageId;

        if (!src) return;

        img.setAttribute('src', src);
        updateStatus(container, `Загрузка... [${src.split('my-images')[1]}]`);
        logImage(imageId, 'Загрузка началась', src);

        img.addEventListener('load', () => {
          updateStatus(container, `Загружено! [${src.split('my-images')[1]}]`, true);
          logImage(imageId, 'Загружено', src);
        });

        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  }, {
    rootMargin: '0px 0px 100px 0px', // Начинаем загрузку за 100px до появления во viewport
  });

  lazyImages.forEach(img => {
    imageObserver.observe(img);
  });

  // 4. "шакальная" картинка с Intersection Observer
  const blurryContainers2 = document.querySelectorAll<HTMLElement>('.placeholder-container-2');
  const blurryObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const container = entry.target as HTMLImageElement;
        const placeholderImg = container.querySelector<HTMLImageElement>('.placeholder-img');
        const fullSrc = container.dataset.fullSrc;
        const imageId = container.dataset.imageId;
        if (!placeholderImg || !fullSrc) return;

        const fullImage2 = new Image();
        fullImage2.src = fullSrc;

        updateStatus(container, `Загрузка основного изображения... [${fullSrc.split('my-images')[1]}]`);
        logImage(imageId, 'Загрузка полного разрешения началась', fullSrc);

        fullImage2.addEventListener('load', () => {
          // TODO:
          const newImg = document.createElement('img');
          newImg.src = fullSrc;
          newImg.alt = placeholderImg.alt;
          newImg.width = placeholderImg.width;
          newImg.height = placeholderImg.height;
          newImg.className = 'full-res-img';

          container.appendChild(newImg);

          setTimeout(() => {
            placeholderImg.classList.add('hidden');
            newImg.classList.add('visible');
            updateStatus(container, `Загружено! [${fullSrc.split('my-images')[1]}]`, true);
            logImage(imageId, 'Полное разрешение загружено', fullSrc);
          }, 50);
        });

        observer.unobserve(container);
      }
    });
  }, {
    rootMargin: '0px 0px 100px 0px', // Начинаем загрузку за 100px до появления во viewport
  });

  blurryContainers2.forEach(container => {
    blurryObserver.observe(container);
  })
});
