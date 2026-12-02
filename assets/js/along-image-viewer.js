// Full-size Along captures open in an in-page viewer, so the caption link that
// duplicated them is unnecessary. Without JavaScript the image link still works.
(() => {
  const viewer = document.getElementById('along-image-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;

  const image = viewer.querySelector('img');
  const frames = document.querySelectorAll('.along-capture > a, .along-architecture-frame');
  let openedFrom;

  for (const frame of frames) {
    frame.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openedFrom = frame;
      frame.focus({ preventScroll: true });
      image.alt = frame.querySelector('img').alt;
      image.src = frame.href;
      viewer.showModal();
    });
  }

  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });

  viewer.addEventListener('close', () => {
    openedFrom?.focus({ preventScroll: true });
    openedFrom = undefined;
  });
})();
