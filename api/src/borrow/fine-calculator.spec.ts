import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when returned on time', () => {
    const due = new Date('2026-12-10');
    const returned = new Date('2026-12-10');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('returns 0 when returned early', () => {
    const due = new Date('2026-12-15');
    const returned = new Date('2026-12-12');
    expect(calculateFine(due, returned)).toBe(0);
  });

  it('charges for each day late using default rate', () => {
    const due = new Date('2026-12-10');
    const returned = new Date('2026-12-13');
    expect(calculateFine(due, returned)).toBe(30);
  });

  it('supports a custom daily rate', () => {
    const due = new Date('2026-12-10');
    const returned = new Date('2026-12-12');
    expect(calculateFine(due, returned, 20)).toBe(40);
  });
});