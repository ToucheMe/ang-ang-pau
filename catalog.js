(() => {
  'use strict';

  const contacts = ['+60 18-352 8113', '+60 10-360 0208'].map(label => ({
    label, number: label.replace(/[ -]/g, ''),
  }));

  const categories = {
    pau: 'Pau & Mantao',
    'dim-sum': 'Dim Sum',
    rice: 'Rice',
  };

  // IDs identify the original photographs in the business's two-page menu.
  // Only the five products with a recommendation medal are marked featured.
  const featuredIds = new Set(['110', '109', '108', '107', '111']);

  function product(id, name, zh, category, description, aliases, price = null) {
    return {
      id, name, zh, category, description, aliases, price,
      photo: 'assets/menu/' + id + '.webp',
      featured: featuredIds.has(id),
    };
  }

  const products = [
    // Savoury pau, sweet pau and handmade mantao
    product('110', 'Cha Siew Pau', '叉烧包', 'pau',
      'Pull apart the soft white bun to reveal its sweet and savoury cha siew filling.',
      ['char siu bao', 'char siu pau', 'char siew bao', 'char siew pau', 'cha siu bao', 'cha siu pau', '叉燒包'], 'RM 3 / piece'),
    product('106', 'San Yoke Pau', '生肉飽', 'pau',
      'A savoury meat-filled pau with a small pink dot at the centre of its folds.',
      ['sang yuk pau', 'sang yoke pau', 'san yuk bao', 'meat bun', '生肉包'], 'RM 3 / piece'),
    product('99', 'Chicken Pau', '鸡包', 'pau',
      'A soft, pleated bun filled with chicken. Pair it with siew mai for a savoury breakfast.',
      ['chicken bun', 'chicken bao', '雞包'], 'RM 3 / piece'),
    product('103', 'Tai Pau (pork)', '大包 (猪肉)', 'pau',
      'A large steamed pau with a generous pork centre, finished with a pleated top.',
      ['big pau pork', 'pork bun', 'dai bao', '大肉包', '大包豬肉', '大猪肉包', '猪肉包', '豬肉包'], 'RM 8 / piece'),
    product('104', 'Tai Pau (Chicken)', '大鸡包', 'pau',
      'The larger of the two chicken pau on our menu, with a softly pleated top and a green dot.',
      ['big pau chicken', 'chicken bun', 'dai bao', '大雞包'], 'RM 8 / piece · estimate'),
    product('105', 'Kou yo', '扣肉飽', 'pau',
      'Soft white pau wrapped around a rich, dark braised meat filling.',
      ['kou yoke', 'kau yuk', 'kou rou bao', 'braised meat', '扣肉包'], 'RM 7 / piece'),
    product('101', 'Vegetable Pau', '菜飽', 'pau',
      'A round, smooth white pau with a vegetable filling and a single green dot.',
      ['vegetable bun', 'veggie pau', '菜包', '蔬菜包'], 'RM 3 / piece'),
    product('109', 'Red Bean Pau', '豆沙飽', 'pau',
      'Sweet red bean paste tucked inside a smooth, round steamed bun.',
      ['red bean bao', 'dou sha bao', '豆沙包', '红豆包', '紅豆包'], 'RM 3 / piece'),
    product('108', 'Kaya Pau', '加椰飽', 'pau',
      'A soft steamed bun with a sweet kaya centre. Look for the little orange dot on top.',
      ['kaya bao', 'coconut jam', '咖椰包', '加椰包', '咖椰飽'], 'RM 3 / piece'),
    product('102', 'Ling Yong Pau', '蓮蓉飽', 'pau',
      'A sweet lotus seed paste filling wrapped in soft steamed dough, marked with pink dots.',
      ['lotus seed', 'lotus paste', 'lin yong pau', 'lian rong bao', '莲蓉包', '蓮蓉包', '莲蓉飽'], 'RM 3 / piece'),
    product('100', 'Peanut Pau', '花生包', 'pau',
      'A little pointed bun with a nutty peanut centre. Try it alongside Kaya Pau for a sweet finish.',
      ['peanut bun', 'peanut bao', '花生飽'], 'RM 3 / piece'),
    product('112', 'Handmade Mantao', '手工馒头', 'pau',
      'Soft, colourful steamed buns in four flavours. Choose from pandan, pumpkin, taro and sweet potato.',
      ['mantou', 'pandan', 'pumpkin', 'taro', 'sweet potato', '手工饅頭', '班兰', '南瓜', '芋头', '番薯'], 'RM 1 / mini bun · estimate'),

    // Siew mai, rolls and fish balls
    product('90', 'Siew Mai', '香港烧卖', 'dim-sum',
      'Hong Kong-style dumplings with golden pleated wrappers and a bright orange topping.',
      ['siu mai', 'shumai', 'shu mai', 'siew may', 'hong kong siew mai', '香港燒賣'], 'RM 2 / piece'),
    product('91', 'Teo Chew Siew Mai', '潮州烧卖', 'dim-sum',
      'A Teo Chew take on siew mai, with a vivid green wrapper gathered around the filling.',
      ['teochew siu mai', 'teochew shumai', 'chaozhou', '潮州燒賣'], 'RM 2 / piece'),
    product('88', 'Mushroom Siew Mai', '冬姑烧卖', 'dim-sum',
      'A savoury mushroom variation on siew mai, with a dark slice of mushroom on top.',
      ['mushroom siu mai', 'mushroom shumai', '冬菇烧卖', '冬菇燒賣', '冬姑燒賣'], 'RM 3 / piece'),
    product('87', 'Salted Egg Siew Mai', '咸蛋烧卖', 'dim-sum',
      'Salted egg siew mai with a delicately folded golden wrapper and a bright orange topping.',
      ['salted egg siu mai', 'salted egg shumai', '鹹蛋燒賣', '咸蛋燒賣'], 'RM 3 / piece'),
    product('86', 'Century Egg Siew Mai', '皮蛋烧卖', 'dim-sum',
      'A piece of dark century egg peeks out of the golden wrapper of each dumpling.',
      ['century egg siu mai', 'century egg shumai', 'preserved egg', '皮蛋燒賣'], 'RM 3 / piece'),
    product('83', 'Fu Chok', '腐竹卖', 'dim-sum',
      'Delicate folds of golden bean curd skin rolled around a savoury filling.',
      ['fu zhu', 'foo chuk', 'beancurd', 'tofu skin', '腐竹賣', '腐竹卷'], 'RM 3 / piece'),
    product('85', 'Sweet Sour Roll', '鲜竹卷', 'dim-sum',
      'Golden rolls coated in a glossy red sauce with a sweet and tangy flavour.',
      ['sweet and sour roll', 'sweet & sour', '鮮竹卷', '鮮竹捲'], 'RM 3 / piece · estimate'),
    product('82', 'Seaweed Roll', '紫菜烧卖', 'dim-sum',
      'Savoury dim sum rolled in a dark, glossy sheet of seaweed.',
      ['nori roll', 'seaweed siu mai', 'seaweed siew mai', '紫菜燒賣'], 'RM 3 / piece'),
    product('81', 'Seaweed Crabstick', '紫菜蟹柳卖', 'dim-sum',
      'A dark seaweed wrap with a strip of red and white crabstick running through the centre.',
      ['seaweed crab stick', 'nori crabstick', '紫菜蟹柳賣'], 'RM 2 / piece'),
    product('84', 'Crabstick Roll', '蟹柳烧卖', 'dim-sum',
      'Bright crabstick nestled in a golden wrapper, rolled into a neat, slender parcel.',
      ['crab stick roll', 'crabstick siew mai', 'crabstick siu mai', '蟹柳燒賣'], 'RM 2 / piece · estimate'),
    product('92', 'Fish Ball', '大白鱼圆', 'dim-sum',
      'Smooth white fish balls with a round shape and a springy bite.',
      ['fishball', '大白魚圓', '鱼丸', '魚丸'], 'RM 1 / piece'),
    product('89', 'Fried Fish Ball', '大菜圆', 'dim-sum',
      'Round fish balls with a lightly golden fried exterior. Pair them with the classic white Fish Ball.',
      ['fried fishball', '大菜圓', '炸鱼丸', '炸魚丸'], 'RM 2 / piece'),

    // Rice
    product('107', 'Loh Mai Kai', '米雞', 'rice',
      'A mound of savoury glutinous rice topped with chicken. A hearty choice alongside smaller dim sum dishes.',
      ['lo mai gai', 'lor mai kai', 'lo mai kai', 'sticky rice', 'chicken', '糯米鸡', '糯米雞', '米鸡'], 'RM 6 / portion'),
    product('111', 'Lotus Leaf Rice', '荷葉飯', 'rice',
      'Unfold the lotus leaf to reveal a fragrant parcel of rice.',
      ['lotus rice', 'lotus leaf wrap', '荷叶饭'], 'RM 4 / portion'),
  ];

  function normalize(text) {
    // The PDF's fish radical (U+2EE5) survives NFKC when pasted from the menu.
    return text.normalize('NFKC').toLowerCase().replaceAll('⻥', '鱼').replace(/[\s()[\]\-–—&]+/gu, '');
  }

  const byId = new Map(products.map(item => [item.id, item]));
  function keywords(item) {
    const terms = [item.name, item.zh, ...item.aliases];
    if (item.category === 'dim-sum') terms.push('dim sum', '点心', '點心');
    if (item.category === 'pau') {
      terms.push('steamed buns', item.name.replace(/pau/i, 'bun'));
      if (item.id !== '112') terms.push('pau', 'bao', item.name.replace(/pau/i, 'bao'));
    }
    return terms.map(normalize);
  }

  const searchIndex = new Map(products.map(item => [item.id, keywords(item)]));

  function search(query = '', category = 'all') {
    const term = normalize(query);
    return products.filter(item =>
      (category === 'all' || (category === 'featured' ? item.featured : item.category === category)) &&
      searchIndex.get(item.id).some(name => name.includes(term))
    );
  }

  function readSelection(raw) {
    try {
      const ids = JSON.parse(raw);
      if (Array.isArray(ids)) return [...new Set(ids.filter(id => byId.has(id)))];
    } catch {
      // An incomplete or corrupted storage entry should never block browsing.
    }
    return [];
  }

  function enquiryText(ids) {
    const items = [...new Set(ids)].map(id => byId.get(id)).filter(Boolean);
    if (!items.length) return '';
    return [
      'Hi Ang Ang, could I get wholesale prices, pack sizes and minimum order quantities for these items?',
      '',
      ...items.map(item => '• ' + item.name + ' ' + item.zh),
      '',
      'Thank you!',
    ].join('\n');
  }

  function whatsappLink(message, number = contacts[0].number) {
    const value = typeof number === 'string' ? number.trim() : '';
    const direct = /^\+?[1-9]\d{7,14}$/.test(value);
    const recipient = direct ? value.replace(/^\+/, '') : '';
    return { direct, href: 'https://wa.me/' + recipient + '?text=' + encodeURIComponent(message) };
  }

  const api = { products, categories, contacts, search, readSelection, enquiryText, whatsappLink };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.AngAngCatalog = api;
})();
