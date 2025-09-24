document.addEventListener('DOMContentLoaded', () => {
  const allImageContainers = document.querySelectorAll('.image-container');

  const updateStatus = (container, text, isLoaded = false) => {
    const statusEl = container.querySelector('.status');
    if (statusEl) {
      statusEl.textContent = text;
      if (isLoaded) {
        statusEl.classList.add('loaded');
      } else {
        statusEl.classList.remove('loaded');
        statusEl.classList.add('loading');
      }
    }
  };

  // 1. Жадная загрузка и нативная ленивая загрузка
  allImageContainers.forEach(container => {
    const img = container.querySelector<HTMLImageElement>('img:not([data-src]):not(.placeholder-img)');
    if (img) {
      updateStatus(container, `Loading... [${img.src.split('my-images')[1]}]`);
      if (img.complete) {
        updateStatus(container, `Loaded! (from cache) [${img.src.split('my-images')[1]}]`, true);
      } else {
        img.addEventListener('load', () => {
          updateStatus(container, `Loaded! [${img.src.split('my-images')[1]}]`, true);
        });
      }
    }
  });

  // 2. "шакальная" картинка без Intersection Observer
  const placeholderContainers = document.querySelectorAll<HTMLElement>('.placeholder-container');
  placeholderContainers.forEach(container => {
    const placeholderImg = container.querySelector<HTMLImageElement>('.placeholder-img');
    const fullSrc = container.dataset.fullSrc;
    if (!placeholderImg || !fullSrc) return;

    const fullImage = new Image();
    fullImage.src = fullSrc;

    updateStatus(container, `Loading full image... [${fullSrc.split('my-images')[1]}]`);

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
        updateStatus(container, `Loaded! [${fullSrc.split('my-images')[1]}]`, true);
      }, 50);
    });
  });


  // 3. Ленивая загрузка с Intersection Observer
  const lazyImages = document.querySelectorAll('img[data-src]');
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const src = img.getAttribute('data-src');
        const container = img.closest('.image-container');

        if (!src) return;

        img.setAttribute('src', src);
        updateStatus(container, `Loading... [${src.split('my-images')[1]}]`);

        img.addEventListener('load', () => {
          updateStatus(container, `Loaded! [${src.split('my-images')[1]}]`, true);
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
        const container2 = entry.target;
        const placeholderImg2 = container2.querySelector<HTMLImageElement>('.placeholder-img');
        const fullSrc2 = container2.dataset.fullSrc;
        if (!placeholderImg2 || !fullSrc2) return;

        const fullImage2 = new Image();
        fullImage2.src = fullSrc2;

        updateStatus(container2, `Loading full image... [${fullSrc2.split('my-images')[1]}]`);

        fullImage2.addEventListener('load', () => {
          // TODO:
          const newImg2 = document.createElement('img');
          newImg2.src = fullSrc2;
          newImg2.alt = placeholderImg2.alt;
          newImg2.width = placeholderImg2.width;
          newImg2.height = placeholderImg2.height;
          newImg2.className = 'full-res-img';

          container2.appendChild(newImg2);

          setTimeout(() => {
            placeholderImg2.classList.add('hidden');
            newImg2.classList.add('visible');
            updateStatus(container2, `Loaded! [${fullSrc2.split('my-images')[1]}]`, true);
          }, 50);
        });

        observer.unobserve(container2);
      }
    });
  }, {
    rootMargin: '0px 0px 100px 0px', // Начинаем загрузку за 100px до появления во viewport
  });

  blurryContainers2.forEach(container => {
    blurryObserver.observe(container);
  })
});
