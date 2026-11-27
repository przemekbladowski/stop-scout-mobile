// src/domain/value-objects/RouteNumber.test.ts
import { describe, it, expect } from '@jest/globals';
import { RouteNumber } from './RouteNumber';

describe('RouteNumber', () => {
  it('usuwa prefiks operatora TRISTAR: 10177 -> 177', () => {
    expect(new RouteNumber(10177).value).toBe('177');
  });

  it('zostawia zwykły numer bez zmian', () => {
    expect(new RouteNumber(177).value).toBe('177');
    expect(new RouteNumber('6').value).toBe('6');
  });

  it('obsługuje inne numery z prefiksem', () => {
    expect(new RouteNumber(10001).value).toBe('1');
    expect(new RouteNumber(12345).value).toBe('2345');
  });

  it('null/undefined/pusty -> "?"', () => {
    expect(new RouteNumber(null).value).toBe('?');
    expect(new RouteNumber(undefined).value).toBe('?');
    expect(new RouteNumber('  ').value).toBe('?');
  });

  it('rozpoznaje linie nocne po literze N', () => {
    expect(new RouteNumber('N3').isNightLine()).toBe(true);
    expect(new RouteNumber(177).isNightLine()).toBe(false);
  });

  it('equals porównuje po znormalizowanej wartości', () => {
    expect(new RouteNumber(10177).equals(new RouteNumber(177))).toBe(true);
    expect(new RouteNumber(10177).equals(new RouteNumber(2))).toBe(false);
    expect(new RouteNumber(1).equals(null)).toBe(false);
  });
});
