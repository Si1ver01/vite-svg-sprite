import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../src/logger.js';
describe('createLogger', () => {
  it('emits structured messages', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    createLogger('DEBUG').debug('start', { count: 1 });
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining('"event":"start"'),
    );
    spy.mockRestore();
  });
});
