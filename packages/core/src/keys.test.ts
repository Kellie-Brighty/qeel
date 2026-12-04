import { describe, expect, it } from 'vitest';
import { DERIVATION_VERSION, deriveMLDSASeed, generateRecoveryPhrase, isValidRecoveryPhrase } from './keys.js';

describe('recovery phrase', () => {
  it('generates 24 words', () => {
    expect(generateRecoveryPhrase().split(' ')).toHaveLength(24);
  });

  it('validates its own output and rejects garbage', () => {
    expect(isValidRecoveryPhrase(generateRecoveryPhrase())).toBe(true);
    expect(isValidRecoveryPhrase('not a real phrase at all')).toBe(false);
  });
});

describe('seed derivation', () => {
  const phrase = generateRecoveryPhrase();

  it('is deterministic for the same phrase, passphrase, and version', () => {
    expect(deriveMLDSASeed(phrase)).toEqual(deriveMLDSASeed(phrase));
  });

  it('produces a 32-byte seed (ml_dsa44.lengths.seed)', () => {
    expect(deriveMLDSASeed(phrase)).toHaveLength(32);
  });

  it('rejects an invalid phrase', () => {
    expect(() => deriveMLDSASeed('not a real phrase at all')).toThrow();
  });

  it('a different derivation version produces a cryptographically different seed', () => {
    const a = deriveMLDSASeed(phrase, '', DERIVATION_VERSION);
    const b = deriveMLDSASeed(phrase, '', DERIVATION_VERSION + 1);
    expect(a).not.toEqual(b);
  });

  it('a different passphrase produces a different seed', () => {
    const a = deriveMLDSASeed(phrase, '');
    const b = deriveMLDSASeed(phrase, 'a passphrase');
    expect(a).not.toEqual(b);
  });
});
