(() => {
  const viewer = document.getElementById('workbench-image-viewer');
  if (typeof viewer?.showModal !== 'function') return;

  // The CDN copy is the primary source; the same file is still published from
  // the site, so a failed CDN request falls back to it instead of an empty frame.
  const useFallback = (still) => {
    const fallback = still.getAttribute('data-fallback');
    if (!fallback || still.dataset.fallbackUsed) return;
    still.dataset.fallbackUsed = 'true';
    still.src = fallback;
  };

  for (const still of document.querySelectorAll('.workbench-stills img[data-fallback]')) {
    still.addEventListener('error', () => useFallback(still));
    // An image that already failed while the page was parsing never fires
    // another error event, so check the current state as well.
    if (still.complete && still.naturalWidth === 0) useFallback(still);
  }

  const image = viewer.querySelector('img');
  let openedFrom;
  let closedByPointer = false;

  // iOS Safari draws its own focus ring on a link that receives focus, so a
  // pointer-driven close would leave a black frame around the still.
  const quietClass = 'workbench-pointer-focus';
  // A keyboard close must show the focus indicator in every engine, because
  // not all of them treat a restored focus as focus-visible.
  const keyboardClass = 'workbench-keyboard-focus';

  for (const frame of document.querySelectorAll('.workbench-frame')) {
    frame.addEventListener('pointerdown', () => {
      frame.classList.add(quietClass);
    });

    frame.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openedFrom = frame;
      closedByPointer = false;
      frame.focus({ preventScroll: true });
      image.alt = frame.querySelector('img').alt;
      image.src = frame.href;
      viewer.showModal();
    });
  }

  viewer.addEventListener('pointerdown', () => {
    closedByPointer = true;
  });
  viewer.addEventListener('keydown', () => {
    closedByPointer = false;
  });

  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    const trigger = openedFrom;
    openedFrom = undefined;
    if (!trigger) return;
    const restore = () => {
      trigger.focus({ preventScroll: true });
      trigger.classList.toggle(quietClass, closedByPointer);
      trigger.classList.toggle(keyboardClass, !closedByPointer);
    };
    restore();
    // WebKit restores the focus it recorded before showModal() once the dialog
    // is closed, so assert the trigger focus again afterwards.
    requestAnimationFrame(restore);
    setTimeout(restore, 0);
  });

  // Any keyboard interaction brings the visible focus indicator back.
  document.addEventListener('keydown', () => {
    document.querySelectorAll('.' + quietClass).forEach((element) => element.classList.remove(quietClass));
  }, true);

  // A pointer interaction clears the forced keyboard indicator.
  document.addEventListener('pointerdown', () => {
    document.querySelectorAll('.' + keyboardClass).forEach((element) => element.classList.remove(keyboardClass));
  }, true);
})();
