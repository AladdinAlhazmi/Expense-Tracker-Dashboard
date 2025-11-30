import { CurrencyFormatPipe } from './currency-format.pipe';

describe('CurrencyFormatPipe', () => {
  let pipe: CurrencyFormatPipe;

  beforeEach(() => {
    pipe = new CurrencyFormatPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should format number as USD currency by default', () => {
    const result = pipe.transform(1234.56);
    expect(result).toBe('$1,234.56');
  });

  it('should handle null value', () => {
    const result = pipe.transform(null);
    expect(result).toBe('-');
  });

  it('should handle undefined value', () => {
    const result = pipe.transform(undefined);
    expect(result).toBe('-');
  });

  it('should handle zero value', () => {
    const result = pipe.transform(0);
    expect(result).toBe('$0.00');
  });

  it('should handle small decimal values', () => {
    const result = pipe.transform(0.99);
    expect(result).toBe('$0.99');
  });

  it('should handle large numbers', () => {
    const result = pipe.transform(1000000);
    expect(result).toBe('$1,000,000.00');
  });

  it('should format with custom currency', () => {
    const result = pipe.transform(100, 'EUR', 'de-DE');
    expect(result).toContain('100');
    expect(result).toContain('€');
  });

  it('should round to two decimal places', () => {
    const result = pipe.transform(10.999);
    expect(result).toBe('$11.00');
  });
});

