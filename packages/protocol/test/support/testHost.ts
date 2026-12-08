import { SYNAPLUG_PROTOCOL_API, type ManifestProduct } from '../../src/index.js';

/**
 * The host used by the protocol tests: a made-up application. The protocol
 * knows no real host; its rules are exercised against a neutral one, which
 * the test manifests name whenever they name a product.
 */
export const TEST_HOST_ID = 'test-host';

export const TEST_HOST: ManifestProduct = {
  id: TEST_HOST_ID,
  api: '1.0.0',
  families: { 'ai.chat': 1, 'design.mockup': 1 },
  protocol: SYNAPLUG_PROTOCOL_API,
};
