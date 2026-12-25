/**
 * Resolves once nothing on the page has scrolled for `quiet` milliseconds.
 *
 * Clicking a value focuses its cell, and the browser then scrolls a cell that is partly out of sight
 * into view, smoothly. DevExtreme closes an open list when anything around it scrolls.
 */
export const scrollingSettled = (quiet = 150): Promise<void> => new Promise((resolve) => {
  let timer: ReturnType<typeof setTimeout>;
  const done = () => {
    document.removeEventListener('scroll', wait, true);
    resolve();
  };
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(done, quiet);
  };
  document.addEventListener('scroll', wait, true);
  wait();
});
