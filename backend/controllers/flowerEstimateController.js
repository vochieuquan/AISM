const FlowerPrice = require('../models/FlowerPrice');
const { normalizeFlowerName } = require('../models/FlowerPrice');

const responseSchema = {
  type: 'object',
  properties: {
    isBouquet: { type: 'boolean' },
    flowers: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          quantity: { type: 'integer' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
        },
        required: ['name', 'quantity', 'confidence'],
        additionalProperties: false,
      },
    },
    arrangement: { type: 'string', enum: ['simple', 'standard', 'premium'] },
    notes: { type: 'string' },
  },
  required: ['isBouquet', 'flowers', 'arrangement', 'notes'],
  additionalProperties: false,
};

const formatEstimate = (flowers, priceByName, arrangement, notes) => {
  const lines = flowers.map((flower) => {
    const matchedPrice = priceByName.get(normalizeFlowerName(flower.name));
    if (!matchedPrice) {
      return { ...flower, matched: false, minUnitPrice: null, maxUnitPrice: null, minTotal: null, maxTotal: null };
    }
    return {
      ...flower,
      name: matchedPrice.name,
      matched: true,
      minUnitPrice: matchedPrice.minPrice,
      maxUnitPrice: matchedPrice.maxPrice,
      minTotal: matchedPrice.minPrice * flower.quantity,
      maxTotal: matchedPrice.maxPrice * flower.quantity,
    };
  });

  const pricedLines = lines.filter((line) => line.matched);
  const subtotalMin = pricedLines.reduce((sum, line) => sum + line.minTotal, 0);
  const subtotalMax = pricedLines.reduce((sum, line) => sum + line.maxTotal, 0);
  const arrangementRate = { simple: 0.15, standard: 0.2, premium: 0.25 }[arrangement] || 0.2;
  const roundDown = (value) => Math.floor(value / 1000) * 1000;
  const roundUp = (value) => Math.ceil(value / 1000) * 1000;

  return {
    flowers: lines,
    hasPricedFlowers: pricedLines.length > 0,
    arrangement,
    arrangementRate,
    subtotalMin,
    subtotalMax,
    estimatedMin: roundDown(subtotalMin * (1 + arrangementRate)),
    estimatedMax: roundUp(subtotalMax * (1 + arrangementRate)),
    missingPrices: lines.filter((line) => !line.matched).map((line) => line.name),
    notes,
  };
};

const getOutputText = (response) => (response.output || [])
  .filter((item) => item.type === 'message')
  .flatMap((item) => item.content || [])
  .filter((item) => item.type === 'output_text')
  .map((item) => item.text)
  .join('\n');

const analyzeFlowerImage = async (req, res) => {
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ success: false, message: 'Tính năng phân tích ảnh chưa được cấu hình API key.' });
  }
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Vui lòng chọn ảnh bó hoa (JPG, PNG hoặc WEBP).'});
  }

  try {
    const catalog = await FlowerPrice.find().sort({ name: 1 }).lean();
    const catalogNames = catalog.map((item) => item.name);
    const mimeType = req.file.mimetype;
    const imageData = `data:${mimeType};base64,${req.file.buffer.toString('base64')}`;
    const prompt = [
      'Phân tích ảnh bó hoa do khách gửi để ước tính giá tại tiệm hoa Việt Nam.',
      'Đếm từng loại hoa nhìn thấy; số lượng là số bông ước tính, không đếm lá hoặc hoa trang trí nhỏ không thể xác định.',
      'Nếu bị che khuất, ước tính số lượng hợp lý và thể hiện độ chắc chắn bằng confidence.',
      'Danh mục tên hoa có giá trong cửa hàng:',
      catalogNames.length ? catalogNames.map((name) => `- ${name}`).join('\n') : '(Danh mục đang trống)',
      'Khi hoa trong ảnh trùng với một mục, dùng đúng tên trong danh mục để khớp giá. Nếu không trùng, ghi tên hoa phổ thông bằng tiếng Việt để cửa hàng bổ sung giá.',
      'isBouquet là false nếu ảnh không có bó hoa hoặc cụm hoa được cắm thành bó. arrangement mô tả độ phức tạp tổng thể: simple, standard hoặc premium.',
      'notes viết ngắn gọn bằng tiếng Việt về kiểu bó, màu sắc, hoa khó nhận diện hoặc giới hạn đếm. Không đưa ra giá.',
      'Trả về số lượng mỗi loại hoa là số nguyên từ 1 đến 100. Nếu không phải bó hoa, flowers là mảng rỗng.',
    ].join('\n');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    let aiResponse;
    try {
      aiResponse = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.OPENAI_VISION_MODEL || 'gpt-4.1-mini',
          store: false,
          max_output_tokens: 1200,
          input: [{
            role: 'user',
            content: [
              { type: 'input_text', text: prompt },
              { type: 'input_image', image_url: imageData, detail: 'high' },
            ],
          }],
          text: {
            format: {
              type: 'json_schema',
              name: 'flower_bouquet_analysis',
              strict: true,
              schema: responseSchema,
            },
          },
        }),
      });
    } finally {
      clearTimeout(timeout);
    }

    const apiData = await aiResponse.json().catch(() => ({}));
    if (!aiResponse.ok) {
      console.error('Flower image analysis provider returned an error:', aiResponse.status, apiData.error?.code || 'unknown');
      const status = aiResponse.status === 429 ? 503 : 502;
      return res.status(status).json({ success: false, message: 'Không thể phân tích ảnh lúc này. Vui lòng thử lại sau.' });
    }

    const outputText = getOutputText(apiData);
    if (!outputText) throw new Error('AI response did not include structured text.');
    const analysis = JSON.parse(outputText);
    if (!analysis.isBouquet) {
      return res.status(422).json({ success: false, message: 'Ảnh chưa thể hiện rõ một bó hoa để ước tính. Hãy thử ảnh chụp bó hoa rõ hơn.' });
    }

    const flowers = (Array.isArray(analysis.flowers) ? analysis.flowers : [])
      .slice(0, 30)
      .map((flower) => ({
        name: String(flower.name || '').trim().slice(0, 100),
        quantity: Math.max(1, Math.min(100, Math.round(Number(flower.quantity) || 1))),
        confidence: ['high', 'medium', 'low'].includes(flower.confidence) ? flower.confidence : 'medium',
      }))
      .filter((flower) => flower.name);

    if (!flowers.length) {
      return res.status(422).json({ success: false, message: 'Chưa nhận diện được loại hoa trong ảnh. Hãy thử ảnh rõ hơn.' });
    }

    const priceByName = new Map(catalog.map((price) => [normalizeFlowerName(price.name), price]));
    const estimate = formatEstimate(
      flowers,
      priceByName,
      ['simple', 'standard', 'premium'].includes(analysis.arrangement) ? analysis.arrangement : 'standard',
      String(analysis.notes || '').slice(0, 500)
    );
    return res.json({ success: true, estimate });
  } catch (error) {
    console.error('Flower image analysis failed:', error.name === 'AbortError' ? 'request timed out' : error.message);
    const message = error.name === 'AbortError'
      ? 'Phân tích ảnh mất quá nhiều thời gian. Vui lòng thử lại.'
      : 'Đã xảy ra lỗi khi phân tích ảnh. Vui lòng thử lại.';
    return res.status(502).json({ success: false, message });
  }
};

module.exports = { analyzeFlowerImage, formatEstimate };
