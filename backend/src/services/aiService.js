import { generateCompletion, generateEmbedding } from '../config/ollama.js';
import Product from '../models/Product.js';
import { Category, Inventory } from '../models/models.js';
import Order from '../models/Order.js';

const vectorStore = [];

const FLAVOUR_PATTERNS = [
  { value: 'red_velvet', label: 'Red Velvet', regex: /\bred velvet\b/ },
  { value: 'butterscotch', label: 'Butterscotch', regex: /\bbutterscotch\b/ },
  { value: 'strawberry', label: 'Strawberry', regex: /\bstrawberry\b/ },
  { value: 'pineapple', label: 'Pineapple', regex: /\bpineapple\b/ },
  { value: 'chocolate', label: 'Chocolate', regex: /\b(chocolate|choco|truffle)\b/ },
  { value: 'vanilla', label: 'Vanilla', regex: /\bvanilla\b/ },
  { value: 'mango', label: 'Mango', regex: /\bmango\b/ },
  { value: 'mixed', label: 'Mixed Fruit', regex: /\b(mixed|fruit|rainbow)\b/ },
];

const TYPE_PATTERNS = [
  { value: 'veg', label: 'Eggless', regex: /\b(eggless|veg|vegetarian)\b/ },
  { value: 'non_veg', label: 'With Egg', regex: /\b(non[\s-]?veg|with egg)\b/ },
];

const CATEGORY_ALIASES = [
  { name: 'Birthday Cakes', regex: /\bbirthday\b/ },
  { name: 'Wedding Cakes', regex: /\bwedding\b/ },
  { name: 'Designer Cakes', regex: /\b(designer|theme|custom)\b/ },
  { name: 'Photo Cakes', regex: /\bphoto\b/ },
  { name: 'Cupcakes', regex: /\bcupcakes?\b/ },
  { name: 'Cheesecakes', regex: /\bcheesecakes?\b/ },
];

const SEARCH_STOPWORDS = new Set([
  'a', 'about', 'all', 'an', 'and', 'available', 'cake', 'cakes', 'can', 'for',
  'from', 'give', 'have', 'i', 'in', 'is', 'it', 'me', 'my', 'need', 'of', 'on',
  'people', 'person', 'persons', 'please', 'recommend', 'rs', 'rupees', 'search',
  'serve', 'serves', 'serving', 'servings', 'show', 'suggest', 'that', 'the',
  'this', 'today', 'tomorrow', 'under', 'want', 'with',
]);

const normalizeText = (value = '') => value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getEffectivePrice = (product) => product.offerPrice || product.price || 0;

const criteriaTokensFromPattern = (value = '') => normalizeText(value).split(/\s+/).filter(Boolean);

const parseServingRange = (value = '') => {
  const match = String(value).match(/(\d+)\s*-\s*(\d+)/);
  if (match) {
    return { min: Number(match[1]), max: Number(match[2]) };
  }

  const single = String(value).match(/(\d+)/);
  if (single) {
    const amount = Number(single[1]);
    return { min: amount, max: amount };
  }

  return null;
};

const shouldRunSmartSearch = (message) => {
  const normalized = normalizeText(message);
  return (
    normalized.includes('cake') ||
    FLAVOUR_PATTERNS.some((item) => item.regex.test(normalized)) ||
    TYPE_PATTERNS.some((item) => item.regex.test(normalized)) ||
    CATEGORY_ALIASES.some((item) => item.regex.test(normalized)) ||
    /\b(under|below|less than|within|between|above|over)\s*\d+\b/.test(normalized) ||
    /\b\d+\s*(people|person|persons|servings?)\b/.test(normalized)
  );
};

const parseSmartCakeQuery = (message, conversationHistory = []) => {
  const recentUserContext = conversationHistory
    .filter((entry) => entry?.role === 'user' && typeof entry.content === 'string')
    .slice(-2)
    .map((entry) => entry.content)
    .join(' ');

  const combinedText = `${recentUserContext} ${message}`.trim();
  const normalized = normalizeText(combinedText);
  const latestMessage = normalizeText(message);

  const priceBetweenMatch = normalized.match(/\bbetween\s+(\d+)\s+(?:and|to)\s+(\d+)\b/);
  const maxPriceMatch = normalized.match(/\b(?:under|below|less than|within)\s+(\d+)\b/);
  const minPriceMatch = normalized.match(/\b(?:above|over|more than)\s+(\d+)\b/);

  let minPrice = priceBetweenMatch ? Number(priceBetweenMatch[1]) : null;
  let maxPrice = priceBetweenMatch ? Number(priceBetweenMatch[2]) : null;

  if (!maxPrice && maxPriceMatch) {
    maxPrice = Number(maxPriceMatch[1]);
  }

  if (!minPrice && minPriceMatch) {
    minPrice = Number(minPriceMatch[1]);
  }

  const servingsMatch =
    normalized.match(/\bfor\s+(\d+)\s*(?:people|person|persons|servings?)\b/) ||
    normalized.match(/\b(\d+)\s*(?:people|person|persons|servings?)\b/) ||
    normalized.match(/\bserves?\s+(\d+)\b/);

  const flavour = FLAVOUR_PATTERNS.find((item) => item.regex.test(normalized)) || null;
  const type = TYPE_PATTERNS.find((item) => item.regex.test(normalized)) || null;
  const categoryNames = CATEGORY_ALIASES.filter((item) => item.regex.test(normalized)).map((item) => item.name);

  const keywords = new Set();

  const detectedTokens = new Set([
    ...criteriaTokensFromPattern(flavour?.label),
    ...criteriaTokensFromPattern(type?.label),
    ...categoryNames.flatMap((name) => criteriaTokensFromPattern(name)),
  ]);

  const freeTextTerms = latestMessage
    .replace(/\b\d+\b/g, ' ')
    .split(/\s+/)
    .map((term) => term.trim().toLowerCase())
    .filter((term) => term && term.length > 2 && !SEARCH_STOPWORDS.has(term) && !detectedTokens.has(term));

  freeTextTerms.forEach((term) => keywords.add(term));

  const servingsValue = servingsMatch ? Number(servingsMatch.slice(1).find(Boolean)) : null;

  return {
    normalized,
    latestMessage,
    minPrice,
    maxPrice,
    servings: servingsValue,
    flavour: flavour?.value || null,
    flavourLabel: flavour?.label || null,
    type: type?.value || null,
    typeLabel: type?.label || null,
    categoryNames,
    wantsAvailableToday: /\b(today|now|right now)\b/.test(normalized),
    wantsCake: shouldRunSmartSearch(combinedText),
    keywords: Array.from(keywords),
  };
};

const buildAppliedFilters = (criteria) => {
  const filters = [];

  if (criteria.flavourLabel) filters.push(criteria.flavourLabel);
  if (criteria.typeLabel) filters.push(criteria.typeLabel);
  if (criteria.minPrice != null && criteria.maxPrice != null) filters.push(`Rs ${criteria.minPrice}-${criteria.maxPrice}`);
  else if (criteria.maxPrice != null) filters.push(`Under Rs ${criteria.maxPrice}`);
  else if (criteria.minPrice != null) filters.push(`Above Rs ${criteria.minPrice}`);
  if (criteria.servings) filters.push(`Serves about ${criteria.servings}`);
  if (criteria.categoryNames.length > 0) filters.push(...criteria.categoryNames);
  if (criteria.wantsAvailableToday) filters.push('Available today');

  return filters;
};

const scoreProductAgainstCriteria = (product, criteria) => {
  let score = 0;
  const normalizedProductText = normalizeText([
    product.name,
    product.description,
    product.category?.name,
    ...(product.tags || []),
  ].filter(Boolean).join(' '));

  if (criteria.flavour && product.flavour === criteria.flavour) score += 8;
  if (criteria.type && product.type === criteria.type) score += 6;
  if (criteria.categoryNames.length > 0 && criteria.categoryNames.includes(product.category?.name)) score += 7;

  if (criteria.servings) {
    const servingRange = parseServingRange(product.servings);
    if (servingRange && servingRange.max >= criteria.servings) {
      score += servingRange.min <= criteria.servings ? 7 : 4;
    }
  }

  criteria.keywords.forEach((term) => {
    const keywordRegex = new RegExp(`\\b${escapeRegex(term)}\\b`, 'i');
    if (keywordRegex.test(normalizedProductText)) {
      score += 3;
    }
  });

  if (product.isBestseller) score += 1.5;
  if (product.isFeatured) score += 1;
  score += Math.min(product.rating || 0, 5);

  return score;
};

const serializeProductForChat = (product) => ({
  _id: product._id,
  name: product.name,
  description: product.description,
  price: product.price,
  offerPrice: product.offerPrice,
  images: product.images || [],
  thumbnail: product.thumbnail || null,
  flavour: product.flavour,
  type: product.type,
  servings: product.servings,
  preparationTime: product.preparationTime,
  rating: product.rating,
  totalReviews: product.totalReviews,
  isBestseller: product.isBestseller,
  isFeatured: product.isFeatured,
  category: product.category ? {
    _id: product.category._id,
    name: product.category.name,
  } : null,
});

const buildRecommendationReply = (products, criteria) => {
  const filters = buildAppliedFilters(criteria);
  const filterText = filters.length > 0 ? ` using ${filters.join(', ')}` : '';

  if (products.length === 0) {
    return `I could not find an exact cake match${filterText}. Try a different flavour, a higher budget, or a nearby serving size and I will refine it.`;
  }

  const topLines = products.slice(0, 3).map((product, index) => {
    const price = getEffectivePrice(product);
    const servings = product.servings ? `, serves ${product.servings}` : '';
    return `${index + 1}. ${product.name} - Rs ${price}${servings}`;
  });

  return `Here are the closest cakes from our menu${filterText}:\n\n${topLines.join('\n')}\n\nTell me if you want me to narrow this by flavour, budget, eggless option, or serving size.`;
};

const findSmartProducts = async (message, branchId = null, conversationHistory = []) => {
  const criteria = parseSmartCakeQuery(message, conversationHistory);
  if (!criteria.wantsCake) {
    return {
      products: [],
      criteria,
      appliedFilters: [],
      totalMatches: 0,
    };
  }

  const filter = { isAvailable: true };
  if (branchId) {
    filter.branchId = branchId;
  }
  if (criteria.type) {
    filter.type = criteria.type;
  }
  if (criteria.flavour) {
    filter.flavour = criteria.flavour;
  }

  if (criteria.minPrice != null || criteria.maxPrice != null) {
    const effectivePrice = { $ifNull: ['$offerPrice', '$price'] };
    const checks = [];
    if (criteria.minPrice != null) checks.push({ $gte: [effectivePrice, criteria.minPrice] });
    if (criteria.maxPrice != null) checks.push({ $lte: [effectivePrice, criteria.maxPrice] });
    filter.$expr = checks.length === 1 ? checks[0] : { $and: checks };
  }

  if (criteria.categoryNames.length > 0) {
    const matchedCategories = await Category.find({ name: { $in: criteria.categoryNames } }).select('_id');
    if (matchedCategories.length > 0) {
      filter.category = { $in: matchedCategories.map((item) => item._id) };
    }
  }

  if (criteria.keywords.length > 0) {
    filter.$and = [
      {
        $or: criteria.keywords.map((term) => {
          const regex = new RegExp(escapeRegex(term), 'i');
          return {
            $or: [
              { name: regex },
              { description: regex },
              { tags: regex },
            ],
          };
        }),
      },
    ];
  }

  const products = await Product.find(filter)
    .populate('category', 'name')
    .sort({ isBestseller: -1, rating: -1, totalOrders: -1, createdAt: -1 })
    .limit(24);

  const matchedProducts = products
    .map((product) => ({
      product,
      score: scoreProductAgainstCriteria(product, criteria),
    }))
    .filter(({ score }) => score > 0 || criteria.keywords.length === 0)
    .sort((left, right) => {
      if (right.score !== left.score) return right.score - left.score;
      if ((right.product.rating || 0) !== (left.product.rating || 0)) return (right.product.rating || 0) - (left.product.rating || 0);
      return getEffectivePrice(left.product) - getEffectivePrice(right.product);
    });

  const servingFiltered = criteria.servings
    ? matchedProducts.filter(({ product }) => {
      const range = parseServingRange(product.servings);
      return !range || range.max >= criteria.servings;
    })
    : matchedProducts;

  const fallbackMatches = servingFiltered.length > 0 ? servingFiltered : matchedProducts;

  return {
    products: fallbackMatches.slice(0, 5).map(({ product }) => serializeProductForChat(product)),
    criteria,
    appliedFilters: buildAppliedFilters(criteria),
    totalMatches: fallbackMatches.length,
  };
};

export const buildProductEmbeddings = async (branchId = null) => {
  const filter = branchId ? { branchId, isAvailable: true } : { isAvailable: true };
  const products = await Product.find(filter).populate('category', 'name');

  vectorStore.length = 0;

  for (const product of products) {
    const text = [
      `Product: ${product.name}`,
      `Category: ${product.category?.name || 'Unknown'}`,
      `Description: ${product.description}`,
      `Price: Rs ${getEffectivePrice(product)}`,
      `Flavour: ${product.flavour}`,
      `Type: ${product.type}`,
      `Tags: ${product.tags?.join(', ') || ''}`,
      `Preparation time: ${product.preparationTime} minutes`,
    ].join('\n');

    try {
      const embedding = await generateEmbedding(text);
      vectorStore.push({
        id: product._id.toString(),
        text,
        embedding,
        metadata: {
          name: product.name,
          price: getEffectivePrice(product),
          category: product.category?.name,
          branchId: product.branchId?.toString(),
        },
      });
    } catch (err) {
      console.error(`Failed to embed product ${product.name}: ${err.message}`);
    }
  }
};

const cosineSimilarity = (a, b) => {
  const dot = a.reduce((sum, val, index) => sum + val * b[index], 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (magA * magB);
};

const searchSimilarProducts = async (query, topK = 5, branchId = null) => {
  if (vectorStore.length === 0) return [];

  const queryEmbedding = await generateEmbedding(query);
  const filtered = branchId ? vectorStore.filter((item) => item.metadata.branchId === branchId) : vectorStore;

  return filtered
    .map((item) => ({
      ...item,
      score: cosineSimilarity(queryEmbedding, item.embedding),
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, topK);
};

export const aiChat = async (req, res) => {
  const {
    message,
    branchId,
    conversationHistory = [],
    systemPrompt: clientSystemPrompt = '',
  } = req.body;

  try {
    const smartSearch = await findSmartProducts(message, branchId, conversationHistory);
    const relevantProducts = smartSearch.products;

    if (relevantProducts.length === 0) {
      try {
        await searchSimilarProducts(message, 5, branchId);
      } catch (_error) {
        // Ignore vector fallback failures. The deterministic DB search remains the source of truth.
      }
    }

    const productContext = smartSearch.products.map((product) => {
      const price = getEffectivePrice(product);
      return [
        `${product.name}`,
        `Price: Rs ${price}`,
        product.category?.name ? `Category: ${product.category.name}` : null,
        product.flavour ? `Flavour: ${product.flavour}` : null,
        product.type ? `Type: ${product.type}` : null,
        product.servings ? `Servings: ${product.servings}` : null,
      ].filter(Boolean).join(' | ');
    }).join('\n');

    const filtersText = smartSearch.appliedFilters.length > 0
      ? `Detected search filters: ${smartSearch.appliedFilters.join(', ')}.`
      : 'No explicit search filters were detected.';

    const history = conversationHistory
      .slice(-6)
      .map((entry) => `${entry.role === 'assistant' ? 'Assistant' : 'User'}: ${entry.content}`)
      .join('\n');

    const assistantPrompt = [
      history ? `Conversation so far:\n${history}` : null,
      filtersText,
      productContext ? `Products matched in database:\n${productContext}` : 'No exact database matches found for this request.',
      `Current user message: ${message}`,
    ].filter(Boolean).join('\n\n');

    const storePrompt = `You are the MA Cake customer assistant.

Use the database-matched products when recommending cakes.
Keep replies short, direct, and useful.
If matched products exist, mention 2-3 of them by name and price.
If no product matches exist, explain that clearly and ask for a different flavour, budget, or serving size.
Delivery estimates are typically 45-60 minutes unless the user asks for a future date.
Currency is Indian Rupees.`;

    let response;

    try {
      response = await generateCompletion(
        assistantPrompt,
        [clientSystemPrompt, storePrompt].filter(Boolean).join('\n\n'),
        { temperature: 0.3, num_predict: 512 }
      );
    } catch (_error) {
      response = buildRecommendationReply(smartSearch.products, smartSearch.criteria);
    }

    res.json({
      success: true,
      response,
      relevantProducts,
      smartSearch: {
        detected: smartSearch.criteria.wantsCake,
        appliedFilters: smartSearch.appliedFilters,
        totalMatches: smartSearch.totalMatches,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: `AI Error: ${error.message}` });
  }
};

export const getInventoryAlerts = async (req, res) => {
  const branchId = req.params.branchId;

  if (!branchId || !branchId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ success: false, message: 'Invalid branch ID' });
  }

  const items = await Inventory.find({ branchId });
  const lowItems = items.filter((item) => item.status === 'low_stock' || item.status === 'out_of_stock');

  if (lowItems.length === 0) {
    return res.json({ success: true, alerts: [], message: 'All inventory levels are healthy!' });
  }

  const itemList = lowItems
    .map((item) => `${item.itemName}: ${item.currentQuantity} ${item.unit} (min: ${item.minQuantity} ${item.unit})`)
    .join('\n');

  const prompt = `Generate smart inventory restock recommendations for a cake shop.

Low or out of stock items:
${itemList}

Provide:
1. Priority items to restock immediately
2. Estimated quantities needed for a week
3. Tips to avoid stockouts
Keep it concise and actionable.`;

  const analysis = await generateCompletion(
    prompt,
    'You are an expert inventory manager for a cake shop. Give practical, specific advice.'
  );

  res.json({
    success: true,
    alerts: lowItems,
    aiAnalysis: analysis,
  });
};

export const getOrderAnalytics = async (req, res) => {
  const branchId = req.params.branchId;

  if (branchId === 'all' || !branchId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ success: false, message: 'Invalid branch ID' });
  }

  const days = Number(req.query.days) || 7;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const orders = await Order.find({
    branch: branchId,
    createdAt: { $gte: since },
    status: { $ne: 'cancelled' },
  }).populate('items.product', 'name category');

  const stats = {
    totalOrders: orders.length,
    totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
    avgOrderValue: orders.length ? orders.reduce((sum, order) => sum + order.total, 0) / orders.length : 0,
    popularProducts: {},
  };

  orders.forEach((order) => {
    order.items.forEach((item) => {
      const key = item.name;
      stats.popularProducts[key] = (stats.popularProducts[key] || 0) + item.quantity;
    });
  });

  const topProducts = Object.entries(stats.popularProducts)
    .sort(([, left], [, right]) => right - left)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const prompt = `Analyze this ${days}-day cake shop performance data and give insights:
Total Orders: ${stats.totalOrders}
Total Revenue: Rs ${stats.totalRevenue.toFixed(2)}
Average Order Value: Rs ${stats.avgOrderValue.toFixed(2)}
Top Products: ${topProducts.map((product) => `${product.name} (${product.count} orders)`).join(', ')}

Provide 3-4 specific, actionable insights and recommendations to improve business.`;

  const analysis = await generateCompletion(
    prompt,
    'You are a business analyst specializing in food e-commerce.'
  );

  res.json({
    success: true,
    stats: { ...stats, topProducts },
    aiInsights: analysis,
  });
};

export const generateCakeDescription = async (req, res) => {
  const { name, flavour, category, price, ingredients } = req.body;

  const prompt = `Write an enticing, mouthwatering product description for a cake:
Name: ${name}
Flavour: ${flavour}
Category: ${category}
Price: Rs ${price}
Key Ingredients: ${ingredients?.join(', ') || 'not specified'}

Write a 2-3 sentence description that makes customers want to buy it. Be poetic but accurate. Focus on taste, texture, and occasion.`;

  const description = await generateCompletion(
    prompt,
    'You are a professional food copywriter specializing in luxury desserts.'
  );

  res.json({ success: true, description });
};
