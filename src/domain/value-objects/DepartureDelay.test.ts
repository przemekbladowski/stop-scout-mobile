// src/domain/value-objects/DepartureDelay.test.ts
import { describe, it, expect } from '@jest/globals';
import { DepartureDelay } from './DepartureDelay';

describe('DepartureDelay', () => {
  describe('kategoria ON_TIME (na czas)', () => {
    it.each([0, -30, null, undefined])('traktuje %p jako "Na czas"', (value) => {
      const d = new DepartureDelay(value as number | null | undefined);
      expect(d.severity).toBe('ON_TIME');
      expect(d.formattedText).toBe('Na czas');
      expect(d.shouldAnimate).toBe(false);
    });
  });

  describe('kategoria MINOR (poniżej 120 s)', () => {
    it('formatuje 90 s jako "+90s"', () => {
      const d = new DepartureDelay(90);
      expect(d.severity).toBe('MINOR');
      expect(d.formattedText).toBe('+90s');
      expect(d.shouldAnimate).toBe(false);
    });

    it('granica: 119 s to wciąż MINOR w sekundach', () => {
      const d = new DepartureDelay(119);
      expect(d.severity).toBe('MINOR');
      expect(d.formattedText).toBe('+119s');
    });
  });

  describe('kategoria MAJOR (120 s i więcej)', () => {
    it('granica: 120 s to MAJOR, "+2 min", z animacją', () => {
      const d = new DepartureDelay(120);
      expect(d.severity).toBe('MAJOR');
      expect(d.formattedText).toBe('+2 min');
      expect(d.shouldAnimate).toBe(true);
    });

    it('zaokrągla w dół: 200 s to "+3 min"', () => {
      expect(new DepartureDelay(200).formattedText).toBe('+3 min');
    });
  });

  describe('isDelayed / equals', () => {
    it('isDelayed zależy od znaku', () => {
      expect(new DepartureDelay(10).isDelayed()).toBe(true);
      expect(new DepartureDelay(0).isDelayed()).toBe(false);
    });

    it('equals porównuje przez wartość', () => {
      expect(new DepartureDelay(60).equals(new DepartureDelay(60))).toBe(true);
      expect(new DepartureDelay(60).equals(new DepartureDelay(61))).toBe(false);
      expect(new DepartureDelay(60).equals(null)).toBe(false);
    });
  });
});
