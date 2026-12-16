// ================= SHOPX PRODUCT CATALOGUE =================
// featured: true means the product also appears on the Home page.
// Every product appears on the Shop page under its category.

const shopxProducts = [
  // EXISTING PRODUCTS
  {
    name: "Classic Watch", price: 120, category: "accessories",
    categoryLabel: "Accessories",
    image: "https://images.unsplash.com/photo-1631729670375-7b9bc6ba6c07?q=80&w=800&auto=format&fit=crop",
    badge: "New", featured: true
  },
  {
    name: "Wireless Headphones", price: 80, category: "electronics",
    categoryLabel: "Electronics",
    image: "https://images.unsplash.com/photo-1505751104546-4b63c93054b1?q=80&w=800&auto=format&fit=crop",
    featured: true
  },
  {
    name: "Running Shoes", price: 80.75, oldPrice: 95,
    category: "footwear", categoryLabel: "Footwear",
    image: "https://images.unsplash.com/photo-1675625500632-2d276bd51920?q=80&w=800&auto=format&fit=crop",
    badge: "-15%", featured: true
  },
  {
    name: "Travel Bag", price: 60, category: "bags",
    categoryLabel: "Bags",
    image: "https://images.unsplash.com/photo-1448582649076-3981753123b5?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Makeup Set", price: 450, category: "beauty",
    categoryLabel: "Beauty",
    image: "https://images.unsplash.com/photo-1654763837435-66a8bce43aff?q=80&w=800&auto=format&fit=crop",
    badge: "New", featured: false
  },
  {
    name: "Perfume", price: 70, category: "beauty",
    categoryLabel: "Beauty",
    image: "https://images.unsplash.com/photo-1609749282774-5883a366cdd1?q=80&w=800&auto=format&fit=crop",
    featured: true
  },
  {
    name: "Laptop", price: 900, category: "electronics",
    categoryLabel: "Electronics",
    image: "https://images.unsplash.com/photo-1717765960938-58f2d7e2017f?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Smartphone", price: 540, oldPrice: 600,
    category: "electronics", categoryLabel: "Electronics",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
    badge: "-10%", featured: true
  },

  // MEN'S CLOTHING
  {
    name: "Oversized Cotton T-Shirt", price: 24.99,
    category: "mens-clothing", categoryLabel: "Men's Clothing",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
    badge: "Popular", featured: true
  },
  {
    name: "Everyday Hoodie", price: 44.99,
    category: "mens-clothing", categoryLabel: "Men's Clothing",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Slim Fit Jeans", price: 39.99,
    category: "mens-clothing", categoryLabel: "Men's Clothing",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Denim Jacket", price: 69.99,
    category: "mens-clothing", categoryLabel: "Men's Clothing",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
    badge: "New", featured: false
  },

  // WOMEN'S CLOTHING
  {
    name: "Women's Casual Dress", price: 49.99,
    category: "womens-clothing", categoryLabel: "Women's Clothing",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop",
    badge: "Trending", featured: true
  },
  {
    name: "Women's Everyday Top", price: 29.99,
    category: "womens-clothing", categoryLabel: "Women's Clothing",
    image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Knit Cardigan", price: 42.99,
    category: "womens-clothing", categoryLabel: "Women's Clothing",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=800&auto=format&fit=crop",
    featured: false
  },

  // FOOTWEAR
  {
    name: "Classic Sneakers", price: 64.99,
    category: "footwear", categoryLabel: "Footwear",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop",
    badge: "Popular", featured: true
  },

  // BAGS
  {
    name: "Everyday Handbag", price: 54.99,
    category: "bags", categoryLabel: "Bags",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Urban Backpack", price: 42.99,
    category: "bags", categoryLabel: "Bags",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop",
    featured: false
  },

  // ACCESSORIES
  {
    name: "Polarized Sunglasses", price: 19.99,
    category: "accessories", categoryLabel: "Accessories",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Minimalist Wallet", price: 24.99,
    category: "accessories", categoryLabel: "Accessories",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?q=80&w=800&auto=format&fit=crop",
    featured: false
  },

  // BEAUTY
  {
    name: "Skincare Set", price: 34.99,
    category: "beauty", categoryLabel: "Beauty",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=800&auto=format&fit=crop",
    badge: "New", featured: false
  },

  // HOME & LIVING
  {
    name: "Modern Desk Lamp", price: 34.99,
    category: "home-living", categoryLabel: "Home & Living",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Ceramic Coffee Mug", price: 12.99,
    category: "home-living", categoryLabel: "Home & Living",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Decorative Cushion", price: 27.99,
    category: "home-living", categoryLabel: "Home & Living",
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?q=80&w=800&auto=format&fit=crop",
    featured: false
  },

  // MORE ELECTRONICS
  {
    name: "Portable Speaker", price: 59.99,
    category: "electronics", categoryLabel: "Electronics",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=800&auto=format&fit=crop",
    featured: false
  },
  {
    name: "Smartwatch", price: 149.99,
    category: "electronics", categoryLabel: "Electronics",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop",
    featured: false
  }
];

// Format prices consistently.
function shopxFormatPrice(price) {
  return "$" + Number(price).toFixed(2).replace(/\.00$/, "");
}

// Build each product using your existing ShopX card classes.
function shopxCreateCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.dataset.category = product.category;

  const badgeClass = product.badge && product.badge.startsWith("-")
    ? "product-badge sale"
    : "product-badge";

  const badgeHTML = product.badge
    ? `<span class="${badgeClass}">${product.badge}</span>`
    : "";

  const oldPriceHTML = product.oldPrice
    ? `<span class="product-price-old">${shopxFormatPrice(product.oldPrice)}</span>`
    : "";

  card.innerHTML = `
    <div class="product-img">
      ${badgeHTML}
      <img src="${product.image}" alt="${product.name}" loading="lazy">
    </div>

    <div class="product-info">
      <div class="product-category">${product.categoryLabel}</div>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-stars">★★★★★ <span>Demo rating</span></div>

      <div class="price-row">
        <span class="product-price">${shopxFormatPrice(product.price)}</span>
        ${oldPriceHTML}
      </div>

      <button type="button" class="product-btn" onclick="addToCart(this)">
        Add to Cart
      </button>
    </div>
  `;

  return card;
}

// Show all products on Shop and featured products on Home.
function shopxRenderProducts() {
  const shopGrid = document.getElementById("productGrid");
  const featuredGrid = document.getElementById("featuredGrid");

  if (shopGrid) {
    shopxProducts.forEach(function (product) {
      shopGrid.appendChild(shopxCreateCard(product));
    });
  }

  if (featuredGrid) {
    shopxProducts
      .filter(function (product) {
        return product.featured;
      })
      .forEach(function (product) {
        featuredGrid.appendChild(shopxCreateCard(product));
      });
  }
}

shopxRenderProducts();