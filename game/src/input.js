// Mouse input for the point-and-click game: every click and hover is translated
// from page pixels into canvas pixels and queued for the loop to read.
export function createInput(canvas) {
  const clicks = [];
  let mouse = { x: -1, y: -1 };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('click', (event) => {
    clicks.push(toCanvas(event));
  });
  canvas.addEventListener('mousemove', (event) => {
    mouse = toCanvas(event);
  });
  canvas.addEventListener('mouseleave', () => {
    mouse = { x: -1, y: -1 };
  });

  return {
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    mouse() {
      return mouse;
    },
  };
}
