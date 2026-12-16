/* ShopXAI large catalogue prototype.
 * It generates 1,000 SAMPLE listings on demand for each subcategory instead of
 * storing a huge, repetitive HTML page. Sample listings are not real inventory.
 */
(() => {
  'use strict';

  const STYLES = ['Classic', 'Everyday', 'Modern', 'Premium', 'Minimal', 'Signature', 'Trendy', 'Urban', 'Essential', 'Comfort', 'Smart', 'Studio', 'Weekend', 'Performance', 'Lightweight', 'Textured', 'Contemporary', 'Versatile', 'Statement', 'Timeless'];
  const COLORS = ['Black', 'White', 'Navy', 'Beige', 'Olive', 'Maroon', 'Rose', 'Blue', 'Grey', 'Green', 'Brown', 'Red', 'Lavender', 'Cream', 'Teal', 'Mustard', 'Pink', 'Charcoal', 'Tan', 'Multicolour'];
  const DETAILS = {
    fashion: ['Cotton Blend', 'Linen Blend', 'Relaxed Fit', 'Slim Fit', 'Printed Finish', 'Solid Finish', 'Textured Finish', 'Lightweight Feel', 'Stretch Fit', 'Regular Fit', 'Ribbed Finish', 'Floral Detail', 'Striped Detail', 'Everyday Comfort', 'Premium Finish', 'Soft Touch', 'Easy-Care Fabric', 'Classic Cut', 'Modern Cut', 'All-Season Style'],
    footwear: ['Cushioned Sole', 'Everyday Comfort', 'Lightweight Build', 'Grip Sole', 'Soft Lining', 'Flexible Fit', 'Classic Finish', 'Sport Design', 'Easy Fastening', 'Textured Finish', 'Breathable Upper', 'Padded Support', 'Low-Profile Sole', 'All-Day Wear', 'Weather-Ready Finish', 'Minimal Design', 'Trail Grip', 'Slip-On Style', 'Durable Build', 'Premium Finish'],
    beauty: ['Matte Finish', 'Hydrating Formula', 'Glow Finish', 'Soft-Matte Look', 'Daily Care', 'Gentle Formula', 'Lightweight Feel', 'Fresh Finish', 'Smooth Texture', 'Long-Wear Style', 'Fragrance-Free Option', 'Radiance Care', 'Moisture Support', 'Everyday Formula', 'Silky Texture', 'Sheer Finish', 'Rich Care', 'Balancing Care', 'Soft Touch', 'Premium Blend'],
    electronics: ['64 GB Edition', '128 GB Edition', '256 GB Edition', 'Fast-Charge Edition', 'Wireless Edition', 'Compact Edition', 'Pro Edition', 'Lite Edition', 'Studio Edition', 'Travel Edition', 'Smart Edition', 'Noise-Control Edition', 'HD Edition', 'Long-Battery Edition', 'USB-C Edition', 'Bluetooth Edition', 'Portable Edition', 'Creator Edition', 'Home Edition', 'Premium Edition'],
    home: ['Wood-Look Finish', 'Compact Design', 'Space-Saving Build', 'Easy-Care Surface', 'Soft-Touch Finish', 'Modern Profile', 'Classic Profile', 'Stackable Design', 'Multi-Use Build', 'Lightweight Build', 'Durable Finish', 'Premium Finish', 'Minimal Design', 'Everyday Utility', 'Easy-Clean Surface', 'Textured Finish', 'Flexible Storage', 'Warm-Tone Finish', 'Cool-Tone Finish', 'All-Room Style'],
    grocery: ['Everyday Pack', 'Family Pack', 'Small Pack', 'Value Pack', 'Travel Pack', 'Pantry Pack', 'Single Serve', 'Multi-Pack', 'Classic Selection', 'Premium Selection', 'Quick-Use Pack', 'Kitchen Essential', 'Snack Pack', 'Storage-Friendly Pack', 'Daily Use', 'Share Pack', 'Light Pack', 'Large Pack', 'Convenience Pack', 'Sample Variety'],
    sports: ['Performance Fit', 'Training Edition', 'Outdoor Edition', 'Lightweight Build', 'Grip Design', 'Comfort Support', 'Everyday Active', 'Trail Edition', 'Compact Design', 'Durable Build', 'Breathable Finish', 'Flexible Design', 'Pro Training', 'Recovery Edition', 'Travel Ready', 'All-Weather Design', 'Studio Edition', 'Multi-Sport Use', 'Classic Design', 'Premium Build'],
    office: ['Compact Edition', 'Everyday Pack', 'Professional Finish', 'Portable Design', 'Refillable Edition', 'Organized Set', 'Heavy-Duty Build', 'Minimal Design', 'Premium Paper', 'Desk Essential', 'Travel Edition', 'Multi-Use Pack', 'Creative Edition', 'Workday Pack', 'Classic Finish', 'Space-Saving Design', 'Easy-Store Pack', 'Study Edition', 'Business Edition', 'Value Set'],
    toys: ['Starter Set', 'Creative Edition', 'Family Game', 'Travel Edition', 'Learning Set', 'Classic Play', 'Builder Set', 'Puzzle Edition', 'Compact Pack', 'Party Game', 'Outdoor Edition', 'Skill Challenge', 'Discovery Set', 'Cooperative Play', 'Strategy Edition', 'Beginner Pack', 'Advanced Set', 'Collectible Style', 'Activity Pack', 'Gift Edition'],
    travel: ['Carry-On Edition', 'Lightweight Build', 'Organizer Set', 'Weather-Ready Finish', 'Compact Pack', 'Multi-Pocket Design', 'Travel Essential', 'Foldable Edition', 'Weekend Edition', 'Long-Trip Edition', 'Secure Storage', 'Quick-Access Design', 'Durable Finish', 'Minimal Profile', 'Premium Edition', 'Outdoor Ready', 'Easy-Carry Design', 'Expandable Edition', 'Everyday Travel', 'Family Travel'],
    automotive: ['Compact Kit', 'Everyday Utility', 'Workshop Edition', 'Durable Build', 'Precision Set', 'Travel Edition', 'Easy-Store Pack', 'Heavy-Duty Finish', 'Universal Style', 'Maintenance Essential', 'Multi-Tool Set', 'Quick-Care Pack', 'Garage Edition', 'Professional Set', 'Portable Design', 'Weather-Ready Finish', 'Value Kit', 'Premium Build', 'Safety Accessory', 'Storage Edition'],
    pets: ['Everyday Pack', 'Comfort Edition', 'Small Pet Size', 'Medium Pet Size', 'Large Pet Size', 'Travel Edition', 'Easy-Clean Design', 'Durable Build', 'Play Edition', 'Training Edition', 'Cozy Finish', 'Outdoor Edition', 'Interactive Style', 'Feeding Essential', 'Grooming Edition', 'Compact Pack', 'Premium Finish', 'Multi-Pack', 'Soft-Touch Build', 'Home Edition'],
    garden: ['Indoor Edition', 'Outdoor Edition', 'Compact Design', 'Weather-Ready Finish', 'Easy-Care Build', 'Starter Kit', 'Garden Essential', 'Space-Saving Style', 'Heavy-Duty Build', 'Water-Smart Edition', 'Seasonal Pack', 'Portable Design', 'Decorative Finish', 'Precision Tool', 'Multi-Use Kit', 'Natural-Tone Finish', 'Premium Build', 'Low-Maintenance Style', 'Balcony Edition', 'Large-Space Edition'],
    instruments: ['Beginner Edition', 'Studio Edition', 'Portable Build', 'Practice Pack', 'Performance Edition', 'Classic Finish', 'Premium Tone', 'Compact Design', 'Recording Edition', 'Stage Edition', 'Travel Edition', 'Durable Build', 'Essential Kit', 'Creator Edition', 'Learning Set', 'Professional Style', 'Home Edition', 'Lightweight Build', 'Accessory Pack', 'Signature Edition'],
    health: ['Daily Wellness', 'Compact Edition', 'Travel Edition', 'Easy-Care Design', 'Comfort Support', 'Home Use', 'Fitness Edition', 'Gentle Design', 'Reusable Edition', 'Personal Care', 'Lightweight Build', 'Routine Essential', 'Portable Pack', 'Premium Finish', 'Simple Controls', 'Beginner Edition', 'Everyday Use', 'Multi-Use Design', 'Storage Case', 'Value Set']
  };

  const VARIANTS_BY_GROUP = {
    grocery: ['Original', 'Masala', 'Salted', 'Sweet', 'Spicy', 'Mild', 'Roasted', 'Classic', 'Lemon', 'Chocolate', 'Vanilla', 'Cinnamon', 'Herb Blend', 'Tomato', 'Garlic', 'Wholegrain', 'Family Size', 'Mini Pack', 'Value Pack', 'Share Pack'],
    beauty: ['Berry', 'Rose', 'Nude', 'Coral', 'Peach', 'Mocha', 'Clear', 'Cherry', 'Bronze', 'Plum', 'Soft Pink', 'Warm Beige', 'Cool Beige', 'Golden', 'Honey', 'Natural', 'Deep Brown', 'Lavender', 'Classic Red', 'Transparent'],
    fashion: COLORS, footwear: COLORS, electronics: COLORS, home: COLORS, sports: COLORS, office: COLORS, toys: COLORS, travel: COLORS, automotive: COLORS, pets: COLORS, garden: COLORS, instruments: COLORS, health: COLORS
  };

  const DEPARTMENTS = [
    { id:'women', name:"Women's Fashion", icon:'👗', group:'fashion', range:[199,5999], subs:['Tops & T-Shirts','Blouses','Shirts','Skirts','Dresses & Frocks','Salwar Suits & Sets','Kurtis & Kurtas','Sarees','Blouses for Sarees','Lehenga Sets','Ethnic Co-ords','Jeans','Trousers','Shorts','Leggings & Jeggings','Sweatshirts & Hoodies','Jackets & Coats','Blazers','Activewear','Sports Bras & Tops','Sleepwear','Loungewear','Lingerie & Innerwear','Maternity Wear','Swimwear','Handbags','Wallets & Purses','Jewellery','Watches','Sunglasses','Belts','Scarves & Dupattas','Hair Accessories','Flats & Sandals','Heels','Sneakers','Boots','Sports Shoes','Makeup','Skincare','Haircare','Fragrances','Bath & Body'] },
    { id:'men', name:"Men's Fashion", icon:'🧥', group:'fashion', range:[249,7999], subs:['T-Shirts','Casual Shirts','Formal Shirts','Jeans','Trousers & Chinos','Shorts','Ethnic Wear','Kurtas & Sets','Blazers & Suits','Jackets & Coats','Sweatshirts & Hoodies','Activewear','Sportswear','Innerwear','Sleepwear','Loungewear','Swimwear','Watches','Wallets','Belts','Ties & Pocket Squares','Sunglasses','Caps & Hats','Bags & Backpacks','Sneakers','Formal Shoes','Loafers','Sandals & Slippers','Boots','Sports Shoes','Grooming','Fragrances'] },
    { id:'kids', name:'Kids & Baby Fashion', icon:'🧸', group:'fashion', range:[99,3999], subs:['Baby Clothing','Infant Sets','Girls Tops','Girls Dresses','Girls Skirts','Girls Ethnic Wear','Boys T-Shirts','Boys Shirts','Boys Jeans','Boys Ethnic Wear','Kids Sleepwear','Kids Activewear','School Uniforms','Kids Jackets','Kids Shoes','Baby Shoes','Kids Sandals','Kids Bags','Kids Accessories','Newborn Essentials','Baby Blankets','Baby Towels'] },
    { id:'footwear', name:'All Footwear', icon:'👟', group:'footwear', range:[299,8999], subs:['Women Sneakers','Men Sneakers','Running Shoes','Walking Shoes','Training Shoes','Sports Shoes','Casual Shoes','Formal Shoes','Loafers','Flats','Sandals','Slippers & Slides','Heels','Wedges','Boots','Hiking Shoes','School Shoes','Kids Shoes','Dance Shoes','Work Shoes','Shoe Care & Insoles'] },
    { id:'bags', name:'Bags & Luggage', icon:'👜', group:'fashion', range:[199,14999], subs:['Handbags','Shoulder Bags','Crossbody Bags','Tote Bags','Clutches','Sling Bags','Backpacks','Laptop Bags','School Bags','Travel Backpacks','Suitcases','Cabin Luggage','Duffel Bags','Gym Bags','Wallets','Card Holders','Cosmetic Bags','Lunch Bags','Organizers','Luggage Accessories'] },
    { id:'accessories', name:'Fashion Accessories', icon:'🕶️', group:'fashion', range:[99,4999], subs:['Sunglasses','Belts','Caps','Hats','Scarves','Stoles','Gloves','Socks','Tights','Hair Clips','Hair Bands','Headbands','Hair Scrunchies','Keychains','Brooches','Cufflinks','Tie Accessories','Umbrellas','Fashion Masks','Phone Charms'] },
    { id:'jewellery', name:'Jewellery & Watches', icon:'💍', group:'fashion', range:[149,29999], subs:['Earrings','Necklaces','Pendants','Chains','Bracelets','Bangles','Rings','Anklets','Jewellery Sets','Artificial Jewellery','Fine Jewellery','Men Jewellery','Watches','Smart Watches','Watch Straps','Jewellery Boxes','Piercing Accessories','Cufflinks','Brooches','Gift Jewellery'] },
    { id:'beauty', name:'Beauty & Makeup', icon:'💄', group:'beauty', range:[99,4999], subs:['Lipsticks','Lip Gloss','Lip Liners','Foundation','Concealer','Powder','Blush','Highlighter','Bronzer','Eyeshadow','Eyeliner','Kajal','Mascara','Eyebrow Products','Makeup Brushes','Makeup Tools','Makeup Remover','Primers & Setting Spray','Nail Polish','Nail Care','Makeup Kits','Beauty Gift Sets'] },
    { id:'skincare', name:'Skincare & Bath', icon:'🧴', group:'beauty', range:[99,3999], subs:['Face Cleansers','Moisturisers','Sunscreen','Serums','Face Masks','Toners','Lip Care','Eye Care','Acne Care','Body Lotion','Body Wash','Bath Soaps','Scrubs','Hand Cream','Foot Care','Shaving Care','Body Oils','Deodorants','Beauty Tools','Skin Care Sets'] },
    { id:'haircare', name:'Haircare & Fragrance', icon:'🧖', group:'beauty', range:[99,5999], subs:['Shampoo','Conditioner','Hair Oils','Hair Masks','Hair Styling','Hair Dryers','Straighteners & Curlers','Hair Brushes','Hair Accessories','Hair Colouring','Men Grooming','Beard Care','Perfumes','Eau de Parfum','Eau de Toilette','Body Mists','Attars','Deodorant Sprays','Fragrance Gift Sets','Travel Fragrance'] },
    { id:'electronics', name:'Electronics', icon:'📱', group:'electronics', range:[299,99999], subs:['Smartphones','Feature Phones','Tablets','Smart TVs','Televisions','Headphones','Earbuds','Bluetooth Speakers','Home Audio','Cameras','Action Cameras','Camera Lenses','Power Banks','Chargers & Cables','Phone Cases','Screen Protectors','Smart Watches','Fitness Bands','Smart Home Devices','Drones','Projectors','Printers','Scanners','Memory Cards','USB Drives','External Storage','Routers','Networking','Computer Accessories','Gaming Consoles'] },
    { id:'computers', name:'Computers & Office Tech', icon:'💻', group:'electronics', range:[199,199999], subs:['Laptops','Desktop Computers','Monitors','Keyboards','Mice','Webcams','Microphones','Laptop Stands','Laptop Bags','Docking Stations','PC Components','Graphics Cards','Processors','RAM','Motherboards','Cooling Systems','Computer Cases','Power Supplies','UPS & Stabilizers','Wi-Fi Adapters','Software & Accessories','Office Printers','Ink & Toner','Hard Drives','SSD Storage','Tablets & Styluses'] },
    { id:'home', name:'Home & Kitchen', icon:'🍳', group:'home', range:[99,29999], subs:['Cookware','Pots & Pans','Kitchen Tools','Cutlery','Dinner Sets','Cups & Mugs','Water Bottles','Lunch Boxes','Storage Containers','Kitchen Organizers','Small Appliances','Mixers & Blenders','Air Fryers','Coffee Makers','Kettles','Toasters','Microwave Accessories','Cleaning Tools','Laundry Essentials','Bathroom Accessories','Bedding','Bedsheets','Pillows','Blankets','Curtains','Towels','Rugs & Mats','Home Fragrance','Home Safety','Home Improvement'] },
    { id:'furniture', name:'Furniture & Home Decor', icon:'🛋️', group:'home', range:[299,99999], subs:['Sofas','Beds','Mattresses','Wardrobes','Desks','Office Chairs','Dining Tables','Dining Chairs','Bookshelves','TV Units','Side Tables','Storage Cabinets','Shoe Racks','Shelves','Lighting','Table Lamps','Floor Lamps','Wall Art','Mirrors','Photo Frames','Decorative Vases','Indoor Decor','Artificial Plants','Planters','Clocks','Cushions','Throws','Door Mats','Balcony Furniture','Furniture Accessories'] },
    { id:'grocery', name:'Grocery & Gourmet', icon:'🥫', group:'grocery', range:[20,4999], subs:['Rice & Grains','Flour & Atta','Pulses & Lentils','Cooking Oils','Spices & Seasonings','Salt & Sugar','Tea','Coffee','Breakfast Cereals','Oats & Muesli','Biscuits & Cookies','Chips & Snacks','Chocolates','Candies','Dry Fruits & Nuts','Seeds','Packaged Foods','Noodles & Pasta','Sauces & Spreads','Pickles','Baking Ingredients','Ready-to-Eat Meals','Beverages','Juices','Water & Hydration','Healthier Snacks','Gourmet Foods','Cooking Essentials','Pet Food','Food Gift Hampers'] },
    { id:'sports', name:'Sports & Fitness', icon:'🏋️', group:'sports', range:[149,29999], subs:['Gym Equipment','Dumbbells & Weights','Resistance Bands','Yoga Mats','Yoga Accessories','Fitness Trackers','Sports Clothing','Running Clothing','Cycling Gear','Cricket','Football','Basketball','Badminton','Tennis','Table Tennis','Swimming Gear','Boxing Gear','Camping Fitness','Recovery Tools','Water Bottles','Sports Bags','Protective Gear','Skating','Racket Sports','Outdoor Games','Exercise Bikes','Treadmills','Training Accessories'] },
    { id:'outdoors', name:'Outdoor & Travel', icon:'🏕️', group:'travel', range:[199,39999], subs:['Suitcases','Travel Backpacks','Travel Organizers','Packing Cubes','Travel Pillows','Travel Bottles','Camping Tents','Sleeping Bags','Camping Furniture','Outdoor Lighting','Hiking Gear','Trekking Poles','Binoculars','Picnic Accessories','Waterproof Bags','Rainwear','Cycling Accessories','Travel Adapters','Passport Holders','Luggage Locks','Car Travel Accessories','Beach Accessories','Outdoor Cookware'] },
    { id:'books', name:'Books & Stationery', icon:'📚', group:'office', range:[29,4999], subs:['Fiction Books','Non-Fiction Books','Academic Books','Children Books','Comics & Graphic Novels','Competitive Exam Books','Computer Books','Business Books','Self-Help Books','Art Books','Notebooks','Diaries & Planners','Pens','Pencils','Markers','Highlighters','Art Supplies','Geometry Sets','School Supplies','Office Supplies','Folders & Files','Paper Products','Desk Organizers','Calendars','Gift Wrap'] },
    { id:'toys', name:'Toys & Games', icon:'🧩', group:'toys', range:[99,14999], subs:['Building Blocks','Action Figures','Dolls','Doll Houses','Board Games','Card Games','Puzzles','STEM Toys','Educational Toys','Soft Toys','Remote Control Toys','Toy Vehicles','Outdoor Toys','Ride-On Toys','Musical Toys','Craft Kits','Pretend Play','Science Kits','Baby Toys','Collectibles','Party Games','Trading Card Accessories'] },
    { id:'automotive', name:'Automotive & Tools', icon:'🛠️', group:'automotive', range:[99,39999], subs:['Car Accessories','Bike Accessories','Car Care','Cleaning Kits','Car Organizers','Seat Covers','Floor Mats','Phone Mounts','Dash Cameras','Tyre Accessories','Helmet Accessories','Vehicle Lighting','Emergency Kits','Hand Tools','Power Tools','Tool Sets','Measuring Tools','Fasteners','Workshop Storage','Safety Equipment','Lubricants & Care','Garage Accessories'] },
    { id:'pets', name:'Pet Supplies', icon:'🐾', group:'pets', range:[49,9999], subs:['Dog Food','Cat Food','Pet Treats','Pet Bowls','Pet Beds','Pet Toys','Collars & Leashes','Pet Clothing','Carriers & Travel','Litter & Accessories','Grooming Tools','Pet Shampoos','Training Supplies','Aquarium Supplies','Fish Food','Bird Supplies','Small Pet Supplies','Pet Cleaning','Scratching Posts','Pet Furniture','Pet Safety'] },
    { id:'office', name:'Office & Business', icon:'🗂️', group:'office', range:[49,19999], subs:['Office Chairs','Office Desks','Desk Organizers','Filing Cabinets','Whiteboards','Presentation Supplies','Calculators','Label Makers','Shredders','Paper Shredders','Meeting Accessories','Ergonomic Accessories','Office Lighting','Business Bags','ID & Badge Holders','Packaging Supplies','Shipping Labels','Receipt Printers','POS Accessories','Conference Audio'] },
    { id:'crafts', name:'Arts & Crafts', icon:'🎨', group:'office', range:[49,9999], subs:['Paints','Paint Brushes','Drawing Pencils','Sketchbooks','Canvas','Craft Paper','DIY Kits','Knitting Supplies','Sewing Supplies','Embroidery Kits','Beads & Jewellery Making','Clay & Sculpting','Calligraphy','Scrapbooking','Craft Storage','Model Making','Origami','Fabric & Felt','Glue & Adhesives','Craft Tools'] },
    { id:'music', name:'Musical Instruments', icon:'🎸', group:'instruments', range:[199,99999], subs:['Acoustic Guitars','Electric Guitars','Keyboards & Pianos','Drums','Percussion','Violins','Wind Instruments','Ukuleles','Audio Interfaces','Studio Monitors','Recording Microphones','Headphones for Music','Instrument Cables','Stands & Supports','Tuners & Metronomes','Instrument Cases','Strings & Reeds','DJ Equipment','Music Accessories','Beginner Instrument Sets'] },
    { id:'garden', name:'Garden & Outdoors', icon:'🪴', group:'garden', range:[49,24999], subs:['Plant Pots','Planters','Gardening Tools','Seeds','Garden Soil','Fertilizer Accessories','Watering Cans','Garden Hoses','Outdoor Lighting','Garden Furniture','Balcony Gardens','Plant Stands','Indoor Plants Accessories','Pruning Tools','Lawn Accessories','Composting Tools','Bird Feeders','Outdoor Decor','Plant Care Tools','Garden Storage'] },
    { id:'baby', name:'Baby Care & Nursery', icon:'🍼', group:'home', range:[99,29999], subs:['Diaper Bags','Baby Bedding','Baby Blankets','Changing Mats','Baby Monitors','Nursery Furniture','Baby Carriers','Strollers & Accessories','Car Seats & Accessories','Feeding Bottles','Bottle Cleaning','Baby Tableware','Baby Bathing','Baby Towels','Baby Grooming','Baby Safety','Nursery Lighting','Baby Storage','Play Mats','Maternity Essentials'] },
    { id:'wellness', name:'Health & Wellness', icon:'🌿', group:'health', range:[99,19999], subs:['Fitness Accessories','Yoga & Meditation','Massage Tools','Posture Supports','Sleep Accessories','Hot & Cold Packs','Personal Scales','Thermometers & Monitors','First Aid Supplies','Reusable Care Supplies','Relaxation Accessories','Water Filters','Air Purifiers','Humidifiers','Travel Wellness','Mobility Accessories','Hearing Protection','Eye Care Accessories','Wellness Journals','Home Comfort Devices'] }
  ];

  const byId = new Map(DEPARTMENTS.map(d => [d.id, d]));
  const subcategoryRecords = [];
  DEPARTMENTS.forEach(dept => dept.subs.forEach((name, i) => subcategoryRecords.push({ id:`${dept.id}-${i}`, name, departmentId:dept.id, departmentName:dept.name, index:i })));
  const state = { deptId:'women', subId:'women-0', query:'', page:1, perPage:24, sort:'recommended', minPrice:'', maxPrice:'', filtered:[] };
  const $ = id => document.getElementById(id);
  const money = amount => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(amount);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug = value => String(value).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const tokensFor = value => slug(value).split(/\s+/).filter(Boolean).map(t => t.length > 3 && t.endsWith('s') ? t.slice(0,-1) : t);
  const tokenMatch = (text, query) => { const target = slug(text); return tokensFor(query).every(token => target.includes(token)); };
  const seedHash = text => { let h=2166136261; for (let i=0;i<text.length;i++) h=Math.imul(h ^ text.charCodeAt(i),16777619); return h>>>0; };

  function detailsFor(group) { return DETAILS[group] || DETAILS.office; }
  function productEmoji(dept) {
    if (dept.id==='women') return '👚'; if (dept.id==='men') return '👕'; if (dept.id==='kids' || dept.id==='toys') return '🧸';
    if (dept.group==='footwear') return '👟'; if (dept.id==='bags' || dept.id==='outdoors') return '👜';
    if (dept.id==='accessories') return '🕶️'; if (dept.id==='jewellery') return '💎'; if (dept.group==='beauty') return '✨';
    if (dept.group==='electronics') return '🔌'; if (dept.id==='home' || dept.id==='furniture' || dept.id==='baby') return '🏠';
    if (dept.id==='grocery') return '🛍️'; if (dept.group==='sports') return '🏃'; if (dept.id==='books') return '📚';
    if (dept.id==='automotive') return '🛠️'; if (dept.id==='pets') return '🐾'; if (dept.id==='crafts') return '🎨';
    if (dept.id==='music') return '🎵'; if (dept.id==='garden') return '🪴'; if (dept.id==='wellness') return '🌿'; return dept.icon;
  }

  // Search phrases for fetching distinct, category-relevant reference images from Wikimedia Commons.
  // The generated catalogue entries are samples, so these photos match the product category,
  // not an exact SKU/colour/fabric variant.
  const PHOTO_SEARCH_TERMS = {
    fashion: 'fashion clothing garment', tops: 't shirt blouse top clothing', skirts: 'women skirt clothing',
    dresses: 'dress frock gown clothing', ethnic: 'Indian ethnic clothing saree kurta lehenga',
    denim: 'jeans trousers denim clothing', jackets: 'jacket coat blazer clothing',
    shoes: 'shoes footwear sneakers', heels: 'high heel shoes sandals', bags: 'handbag backpack luggage bag',
    jewelry: 'jewellery necklace earrings bracelet', sunglasses: 'sunglasses eyewear',
    makeup: 'makeup cosmetics lipstick palette', skincare: 'skincare cosmetics bottles', perfume: 'perfume fragrance bottle',
    watch: 'wristwatch watch product', phone: 'smartphone mobile phone product', laptop: 'laptop computer notebook',
    headphones: 'headphones earbuds audio product', camera: 'camera photography equipment',
    electronics: 'consumer electronics devices', furniture: 'furniture chair table sofa', decor: 'home decor interior design',
    kitchen: 'kitchen cookware appliance', grocery: 'food grocery produce packaged food', drinks: 'coffee tea beverage bottle',
    fitness: 'fitness sports equipment', cycle: 'bicycle cycling', camping: 'camping outdoor equipment tent',
    books: 'book books stack book cover', toys: 'toy toys product', pets: 'pet dog cat accessories',
    garden: 'garden plants gardening tools', automotive: 'car automotive accessories', tools: 'hand tools tool kit',
    music: 'musical instrument guitar drums', office: 'office stationery desk supplies', plants: 'house plants planter',
    baby: 'baby products nursery essentials', general: 'retail product photography'
  };

  function photoKeyFor(dept, sub) {
    const t = `${sub.name} ${dept.name}`.toLowerCase();
    const rules = [
      [/\b(lipstick|lip gloss|lip liner|lip balm|makeup|cosmetic|foundation|concealer|mascara|eyeliner|eyeshadow|blush|highlighter)\b/, 'makeup'],
      [/\b(skincare|skin care|serum|moisturizer|moisturiser|face wash|cleanser|sunscreen|toner|face cream)\b/, 'skincare'],
      [/\b(shampoo|conditioner|haircare|hair care|hair oil|hair dryer|hair brush)\b/, 'skincare'],
      [/\b(perfume|fragrance|deodorant|body mist|cologne)\b/, 'perfume'],
      [/\b(earrings?|necklaces?|jewellery|jewelry|bracelets?|bangles?|rings?|pendants?|anklets?|cufflinks|brooches)\b/, 'jewelry'],
      [/\b(sunglasses|eyeglasses|spectacles|reading glasses)\b/, 'sunglasses'],
      [/\b(handbags?|shoulder bags?|crossbody bags?|tote bags?|clutches|sling bags?|cosmetic bags?|purses|backpacks?|school bags?|laptop bags?|suitcases?|luggage|duffel bags?|gym bags?|wallets|card holders)\b/, 'bags'],
      [/\b(skirts?|girls skirts)\b/, 'skirts'],
      [/\b(dresses?|frocks?|gowns?|girls dresses)\b/, 'dresses'],
      [/\b(sarees?|saris|lehengas?|salwar|kurtis?|kurtas?|ethnic wear|traditional wear|suits & sets|blazers & suits)\b/, 'ethnic'],
      [/\b(sneakers?|trainers?|running shoes?|walking shoes?|training shoes?|sports shoes?|shoes|footwear|loafers?)\b/, 'shoes'],
      [/\b(heels?|wedges?)\b/, 'heels'],
      [/\b(sandals?|slippers?|slides|flats|boots?)\b/, 'shoes'],
      [/\b(tops?|t-shirts?|tees|blouses?|shirts?|polo shirts?|sweatshirts?|hoodies?)\b/, 'tops'],
      [/\b(jeans|trousers|chinos|leggings|jeggings|shorts|pants|denim)\b/, 'denim'],
      [/\b(jackets?|coats?|blazers?)\b/, 'jackets'],
      [/\b(lingerie|underwear|bras|briefs|sleepwear|nightwear|pajamas|pyjamas|nightdress)\b/, 'fashion'],
      [/\b(watches|smartwatches|watch straps)\b/, 'watch'],
      [/\b(smartphones?|mobile phones?|cell phones?|phone cases)\b/, 'phone'],
      [/\b(laptops?|notebooks|chromebooks|computers?|desktops?|monitors)\b/, 'laptop'],
      [/\b(headphones?|earbuds?|earphones?|audio)\b/, 'headphones'],
      [/\b(keyboards?|mice|mouse|chargers?|power banks?|cables|adapters|tablets|ipads?)\b/, 'electronics'],
      [/\b(cameras?|dslr|webcams?)\b/, 'camera'],
      [/\b(televisions?|tvs|projectors|speakers?|soundbars?)\b/, 'electronics'],
      [/\b(furniture|sofas?|couches|beds|wardrobes|chairs|tables|desks)\b/, 'furniture'],
      [/\b(lamps?|lighting|light fixtures|decor|wall art|curtains|rugs|bedding|bedsheets?|pillows?|duvets?|blankets?)\b/, 'decor'],
      [/\b(cookware|pots|pans|kitchen utensils|kitchen tools|dinnerware|plates|bowls|mugs|cups|glassware|appliances|blenders?|mixers?|toasters?|kettles|air fryers|coffee makers)\b/, 'kitchen'],
      [/\b(fruits?|apples?|bananas?|oranges?|vegetables?|tomatoes?|potatoes?|onions?|grocery|groceries|food|pantry|rice|pasta|grains|cereals|spices|snacks?|chips|biscuits|cookies|crackers)\b/, 'grocery'],
      [/\b(tea|coffee|juice|water bottles?|bottles|lunch boxes?|thermos|flasks)\b/, 'drinks'],
      [/\b(yoga|fitness|gym|exercise|weights|dumbbells|sports|football|basketball|cricket|tennis|badminton)\b/, 'fitness'],
      [/\b(cycles|bicycles|bikes|helmets|cycling)\b/, 'cycle'],
      [/\b(camping|tents|hiking|sleeping bags|outdoor)\b/, 'camping'],
      [/\b(books?|novels?|textbooks?|stationery|notebooks?)\b/, 'books'],
      [/\b(toys?|dolls?|teddy bears?|stuffed animals|puzzles?|board games?|card games)\b/, 'toys'],
      [/\b(pet|pets|dogs?|cats?|pet food|pet toys|pet beds)\b/, 'pets'],
      [/\b(plants?|garden|gardening|planters?|flower pots|seeds)\b/, 'garden'],
      [/\b(auto|automotive|car accessories|car care|car tools|motorcycle|car parts)\b/, 'automotive'],
      [/\b(tools?|tool kits|drills|screwdrivers|wrenches)\b/, 'tools'],
      [/\b(instruments?|guitars?|keyboards|drums|violins|musical)\b/, 'music'],
      [/\b(office|desk accessories|printers?|paper|pens|pencils)\b/, 'office'],
      [/\b(baby|newborn|infant|diapers?|strollers?|baby care)\b/, 'baby']
    ];
    for (const [pattern, key] of rules) if (pattern.test(t)) return key;
    if (dept.id === 'electronics' || dept.group === 'electronics') return 'electronics';
    if (dept.id === 'jewellery') return 'jewelry';
    if (dept.id === 'furniture') return 'furniture';
    if (dept.id === 'grocery') return 'grocery';
    if (dept.id === 'books') return 'books';
    if (dept.id === 'toys' || dept.group === 'toys') return 'toys';
    if (dept.group === 'beauty') return 'skincare';
    if (dept.group === 'footwear') return 'shoes';
    if (dept.group === 'fashion') return 'fashion';
    if (dept.group === 'sports') return 'fitness';
    if (dept.id === 'pets') return 'pets';
    if (dept.id === 'garden') return 'garden';
    if (dept.id === 'automotive') return 'automotive';
    if (dept.id === 'music' || dept.id === 'instruments') return 'music';
    if (dept.id === 'office') return 'office';
    return 'general';
  }

  function photoSearchPhrase(dept, sub) {
    const key = photoKeyFor(dept, sub);
    return PHOTO_SEARCH_TERMS[key] || `${sub.name} product`;
  }

  function makeDemoProduct(dept, sub, index) {
    const n = index - 1;
    const style = STYLES[n % STYLES.length];
    const variants = VARIANTS_BY_GROUP[dept.group] || COLORS;
    const color = variants[Math.floor(n / STYLES.length) % variants.length];
    const details = detailsFor(dept.group);
    const detail = details[Math.floor(n / (STYLES.length * COLORS.length)) % details.length];
    const [min,max] = dept.range;
    const amount = Math.round((min + ((index * 7919 + sub.index * 431) % Math.max(1,max-min))) / 10) * 10;
    const id = `${sub.id}-${String(index).padStart(4,'0')}`;
    const palette = [ ['#373051','#826dd0'], ['#163b48','#3a9aab'], ['#41312d','#ba8b78'], ['#262d43','#647ed2'], ['#2d4034','#77a18b'] ][seedHash(id)%5];
    const title = `${style} ${sub.name} — ${color} · ${detail}`;
    return { id, title, price:amount, color, detail, department:dept.name, departmentId:dept.id, subcategory:sub.name, subcategoryId:sub.id, palette, sku:`DEMO-${dept.id.toUpperCase()}-${String(sub.index+1).padStart(2,'0')}-${String(index).padStart(4,'0')}`, demo:true };
  }

  function selectedDepartment() { return byId.get(state.deptId) || DEPARTMENTS[0]; }
  function selectedSubcategory() { return subcategoryRecords.find(s => s.id===state.subId) || subcategoryRecords.find(s => s.departmentId===state.deptId); }

  function fillDepartmentSelect() {
    $('sxcat-department').innerHTML = DEPARTMENTS.map(d => `<option value="${d.id}">${escapeHtml(d.name)}</option>`).join('');
    $('sxcat-department').value = state.deptId;
  }
  function fillSubcategorySelect() {
    const dept = selectedDepartment();
    const subs = subcategoryRecords.filter(s => s.departmentId===dept.id);
    $('sxcat-subcategory').innerHTML = subs.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
    if (!subs.some(s => s.id===state.subId)) state.subId = subs[0].id;
    $('sxcat-subcategory').value = state.subId;
  }
  function renderDepartmentGrid() {
    $('sxcat-department-grid').innerHTML = DEPARTMENTS.map(d => {
      const count = d.subs.length;
      return `<button type="button" class="sxcat-department-card ${d.id===state.deptId?'active':''}" data-dept="${d.id}" aria-pressed="${d.id===state.deptId}"><span class="sxcat-department-icon">${d.icon}</span><span><strong>${escapeHtml(d.name)}</strong><small>${count} subcategories</small></span></button>`;
    }).join('');
    $('sxcat-dept-count').textContent = `${DEPARTMENTS.length} departments · ${subcategoryRecords.length} subcategories`;
  }

  function tryResolveSubcategory(query) {
    if (!query.trim()) return false;
    const tokens = tokensFor(query);
    let best = null, bestScore = 0;
    subcategoryRecords.forEach(sub => {
      const name = slug(sub.name);
      let score = tokens.reduce((sum,t) => sum + (name.includes(t) ? (t.length > 3 ? 3 : 1) : 0), 0);
      const dept = byId.get(sub.departmentId);
      if (slug(dept.name).includes(slug(query))) score += 4;
      if (score > bestScore) { bestScore = score; best = sub; }
    });
    if (best && bestScore >= 2 && best.id !== state.subId) {
      state.deptId = best.departmentId; state.subId = best.id;
      $('sxcat-department').value = state.deptId; fillSubcategorySelect(); renderDepartmentGrid();
      return true;
    }
    return false;
  }

  function getFilteredProducts() {
    const dept = selectedDepartment(); const sub = selectedSubcategory();
    if (!dept || !sub) return [];
    const all = Array.from({length:1000}, (_,i) => makeDemoProduct(dept,sub,i+1));
    const q = state.query.trim();
    let result = all.filter(p => {
      const haystack = `${p.title} ${p.department} ${p.subcategory} ${p.color} ${p.detail} ${p.sku}`;
      if (q && !tokenMatch(haystack,q)) return false;
      if (state.minPrice!=='' && p.price < Number(state.minPrice)) return false;
      if (state.maxPrice!=='' && p.price > Number(state.maxPrice)) return false;
      return true;
    });
    if (state.sort==='price-low') result.sort((a,b)=>a.price-b.price || a.id.localeCompare(b.id));
    else if (state.sort==='price-high') result.sort((a,b)=>b.price-a.price || a.id.localeCompare(b.id));
    else if (state.sort==='name') result.sort((a,b)=>a.title.localeCompare(b.title));
    else result.sort((a,b)=>a.id.localeCompare(b.id));
    return result;
  }

  function getCart() { try { const raw = JSON.parse(localStorage.getItem('shopxCart') || '[]'); return Array.isArray(raw) ? raw : []; } catch (_) { return []; } }
  function saveCart(cart) { try { localStorage.setItem('shopxCart',JSON.stringify(cart)); return true; } catch (_) { return false; } }
  function addToCart(product) {
    const cart = getCart();
    const current = cart.find(item => item && (item.productId===product.id || item.name===product.title));
    if (current) current.quantity = Math.max(1,Number(current.quantity)||1) + 1;
    else cart.push({ productId:product.id, name:product.title, price:product.price, quantity:1, category:product.subcategory, demo:true });
    const ok = saveCart(cart);
    setStatus(ok ? `Added “${product.title}” to the demo cart. Prices and availability are sample data.` : 'Could not save the demo cart in this browser.', ok?'success':'error');
  }
  function getWishlist() { try { const value=JSON.parse(localStorage.getItem('shopxWishlist')||'[]'); return Array.isArray(value)?value:[]; } catch (_) { return []; } }
  function toggleWishlist(product) {
    const wish = getWishlist(); const exists = wish.some(item => (typeof item==='string'?item:item && item.productId)===product.id);
    const next = exists ? wish.filter(item => (typeof item==='string'?item:item && item.productId)!==product.id) : [...wish,{productId:product.id,name:product.title,category:product.subcategory}];
    try { localStorage.setItem('shopxWishlist',JSON.stringify(next)); } catch (_) {}
    setStatus(exists ? 'Removed from your browser-saved wishlist.' : 'Saved to your browser-saved wishlist.', 'success');
    renderProducts();
  }
  function setStatus(message, kind='') { $('sxcat-status').textContent=message; $('sxcat-status').dataset.kind=kind; }
  // Wikimedia Commons supplies different image files for each visible product card.
  // Cache results to avoid repeatedly querying the same search results while browsing.
  const commonsBatchCache = new Map();
  const assignedPhotoByProductId = new Map();
  const photoHistoryStorageKey = 'shopxaiUsedPhotoTitles';
  function readPhotoHistory() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(photoHistoryStorageKey) || '[]');
      return new Set(Array.isArray(saved) ? saved.filter(x => typeof x === 'string').slice(-3000) : []);
    } catch (_) { return new Set(); }
  }
  const usedPhotoTitles = readPhotoHistory();
  function rememberPhoto(photo) {
    if (!photo || !photo.title) return;
    usedPhotoTitles.add(photo.title.toLowerCase());
    try { sessionStorage.setItem(photoHistoryStorageKey, JSON.stringify([...usedPhotoTitles].slice(-3000))); } catch (_) {}
  }
  let photoRenderVersion = 0;

  function metadataText(value) {
    if (!value) return '';
    try {
      return new DOMParser().parseFromString(String(value), 'text/html').body.textContent
        .replace(/\s+/g, ' ').trim();
    } catch (_) {
      return String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    }
  }

  function commonsFilePage(title) {
    return 'https://commons.wikimedia.org/wiki/' + String(title || 'File:Image').replace(/ /g, '_').split('/').map(encodeURIComponent).join('/');
  }

  async function fetchCommonsBatch(query, offset) {
    const key = `${query.toLowerCase()}|${offset}`;
    if (commonsBatchCache.has(key)) return commonsBatchCache.get(key);
    const task = (async () => {
      const url = new URL('https://commons.wikimedia.org/w/api.php');
      url.search = new URLSearchParams({
        action: 'query', format: 'json', origin: '*',
        generator: 'search', gsrnamespace: '6', gsrsearch: query,
        gsrlimit: '50', gsroffset: String(offset),
        prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiurlwidth: '720'
      }).toString();
      const response = await fetch(url.toString(), { mode: 'cors' });
      if (!response.ok) throw new Error(`Photo search returned ${response.status}`);
      const data = await response.json();
      const pages = Object.values(data?.query?.pages || {}).sort((a, b) => (a.index ?? 9999) - (b.index ?? 9999));
      return pages.map(page => {
        const info = page.imageinfo && page.imageinfo[0];
        if (!info) return null;
        const imageUrl = info.thumburl || info.url;
        if (!imageUrl || !/^https:\/\/upload\.wikimedia\.org\//i.test(imageUrl)) return null;
        if (info.mime && !String(info.mime).startsWith('image/')) return null;
        const meta = info.extmetadata || {};
        return {
          url: imageUrl,
          title: page.title || 'File:Reference photo',
          fileUrl: commonsFilePage(page.title),
          artist: metadataText(meta.Artist && meta.Artist.value).slice(0, 70),
          license: metadataText(meta.LicenseShortName && meta.LicenseShortName.value).slice(0, 35),
          index: page.index ?? 9999
        };
      }).filter(Boolean);
    })();
    commonsBatchCache.set(key, task);
    try { return await task; }
    catch (error) { commonsBatchCache.delete(key); throw error; }
  }

  async function fetchUniqueCommonsPhotos(dept, sub, start, count) {
    const primary = photoSearchPhrase(dept, sub);
    const queries = [...new Set([sub.name, primary, `${dept.name} ${sub.name}`].map(q => q.trim()).filter(Boolean))];
    if (!count) return [];
    const unique = [];
    const seen = new Set(usedPhotoTitles);
    // Search in 50-result batches (the API's anonymous request limit) and never reuse an image
    // inside the current visible page. Offsets spread images over different catalogue pages.
    const baseOffset = Math.abs(start) % 400;
    for (const query of queries) {
      for (let batch = 0; batch < 3 && unique.length < count; batch++) {
        const offset = (baseOffset + batch * 50) % 400;
        let items = [];
        try { items = await fetchCommonsBatch(query, offset); }
        catch (_) { break; }
        for (const item of items) {
          const identity = item.title.toLowerCase();
          if (seen.has(identity) || seen.has(item.url)) continue;
          seen.add(identity); seen.add(item.url); unique.push(item);
          if (unique.length >= count) break;
        }
      }
      if (unique.length >= count) break;
    }
    return unique;
  }

  function attachPhotoToCard(card, photo, product) {
    const art = card.querySelector('.sxcat-product-art');
    const placeholder = art && art.querySelector('.sxcat-photo-loading');
    const credit = card.querySelector('.sxcat-photo-attribution');
    if (!art || !photo) {
      if (placeholder) placeholder.textContent = 'No unique matching photo was returned. Try refreshing or another category.';
      return;
    }
    const img = document.createElement('img');
    img.className = 'sxcat-product-photo';
    img.alt = `Reference photo for ${product.subcategory}; sample listing ${product.title}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('load', () => { if (placeholder) placeholder.remove(); }, { once: true });
    img.addEventListener('error', () => {
      img.remove();
      assignedPhotoByProductId.delete(product.id);
      if (placeholder) placeholder.textContent = 'This unique photo could not load. Refresh to try again.';
      if (credit) credit.hidden = true;
    }, { once: true });
    art.insertBefore(img, art.firstChild);
    img.src = photo.url;
    if (credit) {
      const attribution = [photo.artist ? `Photo: ${photo.artist}` : 'Photo source', photo.license].filter(Boolean).join(' · ');
      credit.textContent = attribution || 'Photo source & license';
      credit.href = photo.fileUrl;
      credit.title = 'Open the image source and license information on Wikimedia Commons';
      credit.hidden = false;
    }
  }

  async function loadUniqueProductPhotos(products, start, renderVersion, dept, sub) {
    try {
      // Reuse the same photo for the same demo SKU when a card re-renders (e.g. a wishlist click),
      // but never assign a photo that has already been used for a different product in this tab.
      const unassigned = products.filter(product => !assignedPhotoByProductId.has(product.id));
      const photos = await fetchUniqueCommonsPhotos(dept, sub, start, unassigned.length);
      if (renderVersion !== photoRenderVersion) return; // Ignore results for an old page/filter.
      unassigned.forEach((product, index) => {
        const photo = photos[index];
        if (photo) {
          assignedPhotoByProductId.set(product.id, photo);
          rememberPhoto(photo);
        }
      });
      products.forEach(product => {
        const card = $('sxcat-products').querySelector(`[data-product-id="${product.id}"]`);
        if (card) attachPhotoToCard(card, assignedPhotoByProductId.get(product.id), product);
      });
    } catch (_) {
      if (renderVersion !== photoRenderVersion) return;
      $('sxcat-products').querySelectorAll('.sxcat-photo-loading').forEach(node => {
        node.textContent = 'Photo search unavailable. Check your internet connection and refresh.';
      });
    }
  }


  function renderProducts() {
    const dept=selectedDepartment(), sub=selectedSubcategory();
    $('sxcat-current-heading').textContent=dept.name;
    $('sxcat-current-subheading').textContent=`${sub.name} · 1,000 generated demo listings for catalogue testing.`;
    state.filtered=getFilteredProducts();
    const total=state.filtered.length;
    const pages=Math.max(1,Math.ceil(total/state.perPage));
    state.page=Math.min(Math.max(1,state.page),pages);
    const start=(state.page-1)*state.perPage;
    const pageProducts=state.filtered.slice(start,start+state.perPage);
    $('sxcat-result-count').textContent=`${total.toLocaleString('en-IN')} matching demo listings`;
    $('sxcat-listing-summary').textContent=total ? `Showing demo listings ${start+1}–${Math.min(start+state.perPage,total)} of ${total.toLocaleString('en-IN')}.` : 'No demo listings match the current filters.';
    $('sxcat-page-label').textContent=`Page ${state.page} of ${pages}`;
    $('sxcat-prev').disabled=state.page<=1; $('sxcat-next').disabled=state.page>=pages;
    $('sxcat-empty').hidden=total>0;
    $('sxcat-products').innerHTML=pageProducts.map(p=>{
      const wish=getWishlist().some(item=>(typeof item==='string'?item:item && item.productId)===p.id);
      return `<article class="sxcat-product-card" data-product-id="${p.id}">
        <div class="sxcat-product-art" style="--art-a:${p.palette[0]};--art-b:${p.palette[1]}"><div class="sxcat-photo-loading" role="status">Finding a unique ${escapeHtml(p.subcategory)} photo…</div><span class="sxcat-product-demo">REFERENCE PHOTO</span></div>
        <div class="sxcat-product-info"><div class="sxcat-product-sub">${escapeHtml(p.subcategory)}</div><a class="sxcat-photo-attribution" href="#" target="_blank" rel="noopener noreferrer" hidden></a><h3 class="sxcat-product-title">${escapeHtml(p.title)}</h3><div class="sxcat-product-meta"><span class="sxcat-product-price">${money(p.price)}</span><span class="sxcat-product-sku">${p.sku}</span></div><div class="sxcat-product-actions"><button type="button" class="sxcat-btn sxcat-btn-primary" data-add="${p.id}">Add to demo cart</button><button type="button" class="sxcat-btn wish" data-wish="${p.id}" aria-label="${wish?'Remove from':'Add to'} wishlist" title="${wish?'Remove from':'Add to'} wishlist">${wish?'♥':'♡'}</button></div></div>
      </article>`;
    }).join('');
    const photoVersion = ++photoRenderVersion;
    void loadUniqueProductPhotos(pageProducts, start, photoVersion, dept, sub);
  }

  function chooseDepartment(id) {
    const dept=byId.get(id); if (!dept) return;
    state.deptId=id; state.subId=`${id}-0`; state.page=1;
    fillDepartmentSelect(); fillSubcategorySelect(); renderDepartmentGrid(); renderProducts();
    $('sxcat-browser').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function runSearch() {
    const query=$('sxcat-search').value.trim();
    state.query=query; state.page=1;
    if (query) tryResolveSubcategory(query);
    renderProducts();
    setStatus(state.filtered.length ? `Found ${state.filtered.length.toLocaleString('en-IN')} matching demo listing(s) in ${selectedSubcategory().name}.` : 'No matches. Try a shorter phrase or select another subcategory.', state.filtered.length?'success':'error');
  }

  function init() {
    fillDepartmentSelect(); fillSubcategorySelect(); renderDepartmentGrid(); renderProducts();
    $('sxcat-department').addEventListener('change',e=>chooseDepartment(e.target.value));
    $('sxcat-subcategory').addEventListener('change',e=>{state.subId=e.target.value;state.page=1;renderProducts();});
    $('sxcat-department-grid').addEventListener('click',e=>{const b=e.target.closest('[data-dept]');if(b)chooseDepartment(b.dataset.dept);});
    $('sxcat-search-form').addEventListener('submit',e=>{e.preventDefault();runSearch();});
    $('sxcat-search').addEventListener('input',()=>{ if (!$('sxcat-search').value.trim()) {state.query='';state.page=1;renderProducts();setStatus('Search cleared.');} });
    $('sxcat-sort').addEventListener('change',e=>{state.sort=e.target.value;state.page=1;renderProducts();});
    $('sxcat-min-price').addEventListener('change',e=>{state.minPrice=e.target.value;state.page=1;renderProducts();});
    $('sxcat-max-price').addEventListener('change',e=>{state.maxPrice=e.target.value;state.page=1;renderProducts();});
    $('sxcat-per-page').addEventListener('change',e=>{state.perPage=Number(e.target.value)||24;state.page=1;renderProducts();});
    $('sxcat-prev').addEventListener('click',()=>{state.page--;renderProducts();});
    $('sxcat-next').addEventListener('click',()=>{state.page++;renderProducts();});
    $('sxcat-clear-filters').addEventListener('click',()=>{state.query='';state.minPrice='';state.maxPrice='';state.sort='recommended';state.page=1;$('sxcat-search').value='';$('sxcat-min-price').value='';$('sxcat-max-price').value='';$('sxcat-sort').value='recommended';renderProducts();setStatus('Search and price filters cleared.');});
    $('sxcat-products').addEventListener('click',e=>{const add=e.target.closest('[data-add]');const wish=e.target.closest('[data-wish]');if(add){const p=state.filtered.find(item=>item.id===add.dataset.add);if(p)addToCart(p);} if(wish){const p=state.filtered.find(item=>item.id===wish.dataset.wish);if(p)toggleWishlist(p);}});

    $('sxcat-voice').addEventListener('click',()=>{
      const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!Recognition){setStatus('Voice search is not supported by this browser. Please use text search or try a supported Chromium-based browser.','error');return;}
      const rec=new Recognition();rec.lang='en-IN';rec.interimResults=false;rec.maxAlternatives=1;
      setStatus('Listening… say a product, colour, or category.');
      rec.onresult=e=>{$('sxcat-search').value=e.results?.[0]?.[0]?.transcript||'';runSearch();};
      rec.onerror=e=>setStatus(e.error==='not-allowed'?'Microphone permission was denied. Use text search or enable microphone access.':'Voice search did not finish. Please try again.','error');
      rec.onend=()=>{if($('sxcat-status').textContent.startsWith('Listening'))setStatus('No speech detected. Try again or type your search.','error');};
      try{rec.start();}catch(_){setStatus('Voice recognition is already active. Please wait and try again.','error');}
    });

    let photoUrl=null;
    $('sxcat-photo-button').addEventListener('click',()=>$('sxcat-photo').click());
    $('sxcat-photo').addEventListener('change',()=>{
      const file=$('sxcat-photo').files && $('sxcat-photo').files[0];if(!file)return;
      if(!file.type.startsWith('image/')){setStatus('Please select an image file.','error');return;}
      if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=URL.createObjectURL(file);
      $('sxcat-photo-preview').src=photoUrl;$('sxcat-photo-panel').hidden=false;$('sxcat-photo-description').focus();
      setStatus('Photo preview loaded locally. Describe the item to search the demo catalogue.');
    });
    $('sxcat-photo-search').addEventListener('click',()=>{const desc=$('sxcat-photo-description').value.trim();if(!desc){setStatus('Please describe the item in the photo first.','error');$('sxcat-photo-description').focus();return;}$('sxcat-search').value=desc;runSearch();});
    $('sxcat-photo-description').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('sxcat-photo-search').click();}});
    $('sxcat-photo-remove').addEventListener('click',()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=null;$('sxcat-photo').value='';$('sxcat-photo-preview').removeAttribute('src');$('sxcat-photo-panel').hidden=true;$('sxcat-photo-description').value='';setStatus('Photo removed.');});
    window.addEventListener('beforeunload',()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);});
    const urlParams=new URLSearchParams(location.search);const dept=urlParams.get('department');const sub=urlParams.get('subcategory');const q=urlParams.get('search');
    if(dept&&byId.has(dept))chooseDepartment(dept);
    if(sub&&subcategoryRecords.some(s=>s.id===sub)){state.subId=sub;state.deptId=subcategoryRecords.find(s=>s.id===sub).departmentId;fillDepartmentSelect();fillSubcategorySelect();renderDepartmentGrid();renderProducts();}
    if(q){$('sxcat-search').value=q;runSearch();}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
