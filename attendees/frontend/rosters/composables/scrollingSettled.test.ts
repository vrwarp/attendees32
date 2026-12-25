import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { scrollingSettled } from './scrollingSettled';

describe('scrollingSettled', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const settled = () => {
    const done = vi.fn();
    scrollingSettled(150).then(done);
    return done;
  };

  it('resolves after a quiet moment when nothing scrolls', async () => {
    const done = settled();
    await vi.advanceTimersByTimeAsync(149);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toHaveBeenCalled();
  });

  it('waits for a scroll in progress, of the page or of any element in it, to end', async () => {
    const element = document.body.appendChild(document.createElement('div'));
    const done = settled();
    for (const target of [document, element, document]) {
      await vi.advanceTimersByTimeAsync(100);
      target.dispatchEvent(new Event('scroll'));
    }
    await vi.advanceTimersByTimeAsync(149);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toHaveBeenCalled();
  });
});
