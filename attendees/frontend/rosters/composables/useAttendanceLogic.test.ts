import { afterEach, describe, expect, it, vi } from 'vitest';
import { findColumn } from 'devextreme/esm/__internal/grids/grid_core/columns_controller/m_columns_controller_utils';
import { useAttendanceLogic } from './useAttendanceLogic';

vi.mock('devextreme/ui/notify', () => ({ default: vi.fn() }));

afterEach(() => vi.unstubAllGlobals());

describe('the width of a gathering column', () => {
  const start = '2026-12-28T15:00:00-08:00';

  it.each(['7', `future_20_${start}`])('follows check-in and undo in column %s', async (name) => {
    const columns: any[] = [{ name, width: 100, minWidth: 100 }];
    const row: any = { attendee_id: 1, attendances: [], attendingmeets: [{ attending_id: 5, meet_id: 20, character_id: 3 }] };
    const grid = {
      // Finds the column by the rules of the real grid.
      columnOption: (identifier: string, option: string, value?: any) => {
        const column = findColumn(columns, identifier);
        if (value === undefined) return column?.[option];
        if (column) column[option] = value;
      },
      element: () => document.createElement('div'),
      getVisibleRows: () => [{ data: row }],
    };
    vi.stubGlobal('fetch', vi.fn(async (_url: string, options: RequestInit) => {
      const { category } = JSON.parse(options.body as string);
      return new Response(JSON.stringify({ id: 9, gathering: 7, category, start, finish: null }));
    }));
    const { toggleAttendance } = useAttendanceLogic(
      { attendances: '/attendances/' } as any,
      { grid: () => grid, rowChanged: () => {}, openSignature: () => {} },
    );
    const gathering: any = { id: null, meet_id: 20, start };

    await toggleAttendance(row, gathering, name, 0);
    expect(columns[0]).toMatchObject({ width: 150, minWidth: 150 });

    await toggleAttendance(row, gathering, name, 0);
    expect(columns[0]).toMatchObject({ width: 100, minWidth: 100 });
  });
});
