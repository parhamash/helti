import * as Crypto from 'expo-crypto';
import 'fast-text-encoding';

const cryptoApi = globalThis.crypto;

if (!cryptoApi) {
  throw new Error('Secure authentication requires a cryptographic random-number generator.');
}

if (typeof cryptoApi.subtle?.digest !== 'function') {
  Object.defineProperty(cryptoApi, 'subtle', {
    configurable: true,
    value: {
      digest(algorithm: AlgorithmIdentifier, data: BufferSource) {
        const name = typeof algorithm === 'string' ? algorithm : algorithm.name;
        if (name.toUpperCase() !== 'SHA-256') {
          throw new Error(`Unsupported Web Crypto digest algorithm: ${name}`);
        }
        return Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data);
      },
    } satisfies Pick<SubtleCrypto, 'digest'>,
  });
}

if (
  typeof cryptoApi.getRandomValues !== 'function' ||
  typeof cryptoApi.subtle?.digest !== 'function' ||
  typeof globalThis.TextEncoder !== 'function'
) {
  throw new Error('Secure authentication requires Web Crypto and UTF-8 encoding support.');
}
