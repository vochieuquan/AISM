const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const FlowerPrice = require('../models/FlowerPrice');
const { analyzeFlowerImage, formatEstimate } = require('../controllers/flowerEstimateController');

const originalFetch = global.fetch;
const originalFind = FlowerPrice.find;
const originalKey = process.env.GEMINI_API_KEY;
const originalModel = process.env.GEMINI_MODEL;
afterEach(() => {
  global.fetch = originalFetch;
  FlowerPrice.find = originalFind;
  if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = originalKey;
  if (originalModel === undefined) delete process.env.GEMINI_MODEL;
  else process.env.GEMINI_MODEL = originalModel;
});

const analysis = {
  isBouquet: true,
  flowers: [{ name: 'Hoa hồng', quantity: 10, confidence: 'high' }],
  arrangement: 'standard', notes: 'Bó hoa đỏ.',
};
const catalog = [{ name: 'Hoa hồng', minPrice: 10000, maxPrice: 15000 }];
const request = { file: { mimetype: 'image/png', buffer: Buffer.from('test-image') } };
const response = () => ({
  statusCode: 200,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});
const configure = (data = analysis, options = {}) => {
  process.env.GEMINI_API_KEY = 'test-only-key';
  process.env.GEMINI_MODEL = 'gemini-3.5-flash-lite';
  FlowerPrice.find = () => ({ sort: () => ({ lean: async () => catalog }) });
  global.fetch = async () => ({
    ok: !options.status,
    status: options.status || 200,
    json: async () => options.status ? { error: { status: 'RESOURCE_EXHAUSTED' } } : {
      candidates: [{ finishReason: options.finishReason || 'STOP', content: {
        parts: [{ text: options.text === undefined ? JSON.stringify(data) : options.text }],
      } }],
    },
  });
};

test('missing Gemini key returns 503 without contacting provider', async () => {
  delete process.env.GEMINI_API_KEY;
  global.fetch = () => assert.fail('Provider must not be called');
  const res = response();
  await analyzeFlowerImage(request, res);
  assert.equal(res.statusCode, 503);
});

test('missing image returns 400', async () => {
  configure();
  const res = response();
  await analyzeFlowerImage({}, res);
  assert.equal(res.statusCode, 400);
});

test('sends image and JSON schema to Gemini and computes price from catalog', async () => {
  configure();
  const providerFetch = global.fetch;
  global.fetch = async (url, options) => {
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
    assert.equal(options.headers['x-goog-api-key'], 'test-only-key');
    assert.ok(!url.includes('test-only-key'));
    const body = JSON.parse(options.body);
    assert.deepEqual(body.contents[0].parts[1].inlineData, {
      mimeType: 'image/png', data: request.file.buffer.toString('base64'),
    });
    assert.equal(body.generationConfig.responseMimeType, 'application/json');
    assert.ok(body.generationConfig.responseJsonSchema.properties.flowers);
    return providerFetch();
  };
  const res = response();
  await analyzeFlowerImage(request, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.estimate.estimatedMin, 120000);
  assert.equal(res.body.estimate.estimatedMax, 180000);
});

test('non-bouquet image returns 422', async () => {
  configure({ ...analysis, isBouquet: false, flowers: [] });
  const res = response();
  await analyzeFlowerImage(request, res);
  assert.equal(res.statusCode, 422);
});

test('quota exhaustion returns helpful 503', async () => {
  configure(analysis, { status: 429 });
  const res = response();
  await analyzeFlowerImage(request, res);
  assert.equal(res.statusCode, 503);
  assert.match(res.body.message, /hạn mức/);
});

for (const [label, data, options] of [
  ['malformed JSON', analysis, { text: '{' }],
  ['null response', null, {}],
  ['invalid bouquet flag', { ...analysis, isBouquet: 'false' }, {}],
  ['invalid quantity', { ...analysis, flowers: [{ ...analysis.flowers[0], quantity: -3 }] }, {}],
  ['null flower', { ...analysis, flowers: [null] }, {}],
  ['truncated output', analysis, { finishReason: 'MAX_TOKENS' }],
]) {
  test(`rejects ${label} without returning a price`, async () => {
    configure(data, options);
    const res = response();
    await analyzeFlowerImage(request, res);
    assert.equal(res.statusCode, 502);
    assert.equal(res.body.estimate, undefined);
  });
}

test('provider timeout returns 502', async () => {
  configure();
  global.fetch = async () => { throw new DOMException('Timeout', 'AbortError'); };
  const res = response();
  await analyzeFlowerImage(request, res);
  assert.equal(res.statusCode, 502);
  assert.match(res.body.message, /quá nhiều thời gian/);
});

test('body download timeout is also handled', async () => {
  configure();
  global.fetch = async () => ({ ok: true, json: async () => {
    throw new DOMException('Timeout', 'AbortError');
  } });
  const res = response();
  await analyzeFlowerImage(request, res);
  assert.equal(res.statusCode, 502);
  assert.match(res.body.message, /quá nhiều thời gian/);
});

test('unknown flowers are excluded from price and reported explicitly', () => {
  const result = formatEstimate([
    ...analysis.flowers, { name: 'Hoa chưa có giá', quantity: 5, confidence: 'low' },
  ], new Map([['hoa hong', catalog[0]]]), 'standard', '');
  assert.equal(result.estimatedMin, 120000);
  assert.deepEqual(result.missingPrices, ['Hoa chưa có giá']);
  assert.equal(result.flowers[1].minTotal, null);
});
