import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App.vue';

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

describe('the calendar', () => {
  it('opens with one request, for the period on screen', async () => {
    const urls: URL[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      urls.push(new URL(url, 'http://localhost'));
      return new Response('{"data":[]}', { headers: { 'content-type': 'application/json' } });
    }));
    const dataset = {
      calendarsEndpoint: '/calendars/',
      occurrencesEndpoint: '/occurrences/',
      organizationDefaultCalendar: '3',
    };
    mount(App, { props: { dataset }, attachTo: document.body });
    await flushPromises();

    const asked = urls.filter((url) => url.pathname === '/occurrences/').map((url) => url.searchParams);
    expect(asked).toHaveLength(1);
    const today = new Date().toDateString();
    expect(new Date(asked[0].get('start')!).toDateString()).toBe(today);
    expect(new Date(asked[0].get('end')!).toDateString()).toBe(today);
    expect(asked[0].get('calendar')).toBe('3');
  });
});
