import { CircularBuffer } from '../../lib/circularBuffer';

describe('CircularBuffer', () => {
  test('push and getAll preserve order', () => {
    const buf = new CircularBuffer(5);
    buf.push(10, 1);
    buf.push(20, 2);
    buf.push(30, 3);
    expect(buf.getAll().map((s) => s.price)).toEqual([10, 20, 30]);
  });

  test('overwrites oldest when full', () => {
    const buf = new CircularBuffer(3);
    buf.push(1, 1);
    buf.push(2, 2);
    buf.push(3, 3);
    buf.push(4, 4);
    expect(buf.getAll().map((s) => s.price)).toEqual([2, 3, 4]);
  });

  test('getRecent filters by hours', () => {
    const buf = new CircularBuffer(10);
    const now = Date.now();
    buf.push(100, now - 72 * 3600000);
    buf.push(200, now - 1 * 3600000);
    const recent = buf.getRecent(48);
    expect(recent).toHaveLength(1);
    expect(recent[0].price).toBe(200);
  });
});
