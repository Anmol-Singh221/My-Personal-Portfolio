/* ==========================================
   SHOPX PERSONAL SHOPPING ASSISTANT
   Frontend prototype - no backend required
========================================== */

(function () {
  // Make sure products.js is loaded before this file.
  if (
    typeof shopxProducts === "undefined" ||
    typeof shopxCreateCard !== "function"
  ) {
    console.error(
      "ShopX Assistant: Load products.js before shop-assistant.js."
    );
    return;
  }

  const STORAGE_KEY = "shopxAssistantPreferences";

  const categoryNames = {
    electronics: "Electronics",
    "mens-clothing": "Men's Clothing",
    "womens-clothing": "Women's Clothing",
    footwear: "Footwear",
    bags: "Bags",
    accessories: "Accessories",
    beauty: "Beauty",
    "home-living": "Home & Living"
  };

  // Read the customer's saved preferences.
  function loadPreferences() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
      return {};
    }
  }

  let preferences = loadPreferences();

  function savePreferences() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(preferences)
      );
    } catch (error) {
      // The assistant can still work if browser storage is unavailable.
    }
  }

  // Create the floating assistant interface.
  const root = document.createElement("div");
  root.id = "shopx-assistant-root";

  root.innerHTML = `
    <button
      type="button"
      class="shopx-assistant-toggle"
      id="shopxAssistantToggle"
      aria-expanded="false"
      aria-controls="shopxAssistantPanel"
    >
      <span class="shopx-assistant-sparkle">✦</span>
      Ask ShopXAI
    </button>

    <section
      class="shopx-assistant-panel"
      id="shopxAssistantPanel"
      aria-label="ShopXAI Personal Shopping Assistant"
      hidden
    >
      <div class="shopx-assistant-header">
        <div class="shopx-assistant-brand">
          <div class="shopx-assistant-logo">✦</div>
          <div>
            <h3>ShopX Assistant</h3>
            <p>Your personal shopping helper</p>
          </div>
        </div>

        <button
          type="button"
          class="shopx-assistant-close"
          id="shopxAssistantClose"
          aria-label="Close assistant"
        >×</button>
      </div>

      <div
        class="shopx-assistant-messages"
        id="shopxAssistantMessages"
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      ></div>

      <div class="shopx-assistant-quick-prompts">
        <button type="button" data-prompt="Find a casual outfit under $100">
          Casual outfit
        </button>
        <button type="button" data-prompt="Suggest gadgets for study">
          Study gadgets
        </button>
        <button type="button" data-prompt="Recommend products for travel">
          Travel essentials
        </button>
      </div>

      <div
        class="shopx-assistant-results"
        id="shopxAssistantResults"
        hidden
      ></div>

      <form
        class="shopx-assistant-form"
        id="shopxAssistantForm"
      >
        <input
          type="text"
          id="shopxAssistantInput"
          placeholder="Tell me what you're looking for..."
          autocomplete="off"
          aria-label="Describe what you want to shop for"
          maxlength="500"
          required
        >

        <button type="submit" aria-label="Send message">
          ➤
        </button>
      </form>

      <p class="shopx-assistant-note">
        Recommendations use the products currently listed on ShopXAI.
      </p>
    </section>
  `;

  const assistantMount =
  document.getElementById("shopAssistantMount");

if (assistantMount) {
  root.classList.add("shopx-assistant-embedded");
  assistantMount.appendChild(root);
} else {
  document.body.appendChild(root);
}

  const toggleButton = document.getElementById(
    "shopxAssistantToggle"
  );

  const panel = document.getElementById("shopxAssistantPanel");
  const closeButton = document.getElementById("shopxAssistantClose");
  const messages = document.getElementById("shopxAssistantMessages");
  const form = document.getElementById("shopxAssistantForm");
  const input = document.getElementById("shopxAssistantInput");
  const resultsBox = document.getElementById("shopxAssistantResults");

  if (assistantMount) {
  panel.hidden = false;
  toggleButton.hidden = true;
}

  function openAssistant() {
    panel.hidden = false;
    toggleButton.setAttribute("aria-expanded", "true");
    input.focus();
  }

  function closeAssistant() {
    panel.hidden = true;
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.focus();
  }

  toggleButton.addEventListener("click", function () {
    if (panel.hidden) {
      openAssistant();
    } else {
      closeAssistant();
    }
  });

  closeButton.addEventListener("click", closeAssistant);

  // Always display customer messages as text, not HTML.
  function addMessage(text, sender) {
    const message = document.createElement("div");

    message.className =
      "shopx-assistant-message " +
      (sender === "user" ? "is-user" : "is-assistant");

    message.textContent = text;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
  }

  // Understand common product categories from a natural sentence.
  function detectCategory(query) {
    const q = query.toLowerCase();

    if (/\b(men'?s|mens|male|hoodie|jeans|t-?shirt|denim jacket)\b/.test(q)) {
      return "mens-clothing";
    }

    if (/\b(women'?s|womens|female|dress|cardigan|ladies)\b/.test(q)) {
      return "womens-clothing";
    }

    if (/\b(shoes|sneakers|footwear|trainers|running shoes)\b/.test(q)) {
      return "footwear";
    }

    if (/\b(bag|bags|backpack|handbag|luggage|travel)\b/.test(q)) {
      return "bags";
    }

    if (/\b(beauty|makeup|perfume|skincare)\b/.test(q)) {
      return "beauty";
    }

    if (/\b(sunglasses|wallet|watch|accessories)\b/.test(q)) {
      return "accessories";
    }

    if (/\b(home|lamp|mug|cushion|decor|decoration)\b/.test(q)) {
      return "home-living";
    }

    if (/\b(electronics|laptop|smartphone|phone|headphones|headphone|smartwatch|speaker|gadget|tech)\b/.test(q)) {
      return "electronics";
    }

    return null;
  }

  // Understand budgets such as "under $100" or "budget 50".
  function extractBudget(query) {
    const patterns = [
      /\b(?:under|below|less than|up to|within|maximum|max|budget(?: of)?)\s*\$?\s*(\d+(?:\.\d+)?)/i,
      /\$\s*(\d+(?:\.\d+)?)/
    ];

    for (const pattern of patterns) {
      const match = query.match(pattern);

      if (match) {
        return Number(match[1]);
      }
    }

    return null;
  }

  // Save preferences when the customer tells us about them.
  function rememberPreferences(query) {
    const q = query.toLowerCase();
    const category = detectCategory(q);
    const budget = extractBudget(q);

    if (category) {
      preferences.category = category;
    }

    if (budget !== null) {
      preferences.budget = budget;
    }

    if (/\b(casual|everyday|comfortable)\b/.test(q)) {
      preferences.style = "casual";
    } else if (/\b(formal|office wear|business wear)\b/.test(q)) {
      preferences.style = "formal";
    } else if (/\b(sporty|athletic|sportswear)\b/.test(q)) {
      preferences.style = "sporty";
    }

    savePreferences();
  }

  // Give each product a score based on the customer's request.
  function scoreProduct(product, query) {
    const q = query.toLowerCase();

    const name = product.name.toLowerCase();
    const category = product.category;
    const label = (product.categoryLabel || "").toLowerCase();

    let score = 0;

    // Exact product-name matches get the strongest score.
    if (q.includes(name)) {
      score += 12;
    }

    // Match useful words in the product name.
    const words = q.match(/[a-z0-9]+/g) || [];

    words.forEach(function (word) {
      if (word.length >= 4 && name.includes(word)) {
        score += 4;
      }

      if (word.length >= 4 && label.includes(word)) {
        score += 3;
      }
    });

    const outfitIntent =
      /\b(outfit|wear|clothes|clothing|look|party|college|lunch|date|occasion|sunny|summer|casual|dress up)\b/.test(q);

    if (outfitIntent) {
      if (
        category === "mens-clothing" ||
        category === "womens-clothing"
      ) {
        score += 7;
      }

      if (category === "footwear") {
        score += 4;
      }

      if (category === "accessories") {
        score += 2;
      }

      if (/\b(sunny|sun|outdoor|outside)\b/.test(q) &&
          name.includes("sunglasses")) {
        score += 9;
      }
    }

    if (/\b(study|studying|work|office|coding|college project)\b/.test(q)) {
      if (category === "electronics") score += 7;
      if (category === "bags") score += 3;
      if (category === "home-living" && name.includes("lamp")) score += 2;
    }

    if (/\b(travel|trip|holiday|vacation)\b/.test(q)) {
      if (category === "bags") score += 8;
      if (category === "electronics") score += 2;
    }

    if (/\b(fitness|running|gym|sport|sports)\b/.test(q)) {
      if (category === "footwear") score += 8;
      if (category === "electronics" && name.includes("headphones")) score += 3;
    }

    if (/\b(beauty|makeup|skincare|perfume|self-care)\b/.test(q)) {
      if (category === "beauty") score += 8;
    }

    if (/\b(home|room|living room|decor|decoration)\b/.test(q)) {
      if (category === "home-living") score += 8;
    }

    // Use remembered style for broad future requests.
    if (preferences.style === "casual" && outfitIntent) {
      if (
        category === "mens-clothing" ||
        category === "womens-clothing" ||
        category === "footwear"
      ) {
        score += 2;
      }
    }

    if (preferences.style === "sporty" && category === "footwear") {
      score += 2;
    }

    // Slightly favour the Home page's featured products on general searches.
    if (product.featured && score === 0) {
      score = 1;
    }

    return score;
  }

  function showRecommendations(query) {
    const q = query.toLowerCase();

    const category = detectCategory(q);
    const outfitIntent =
      /\b(outfit|wear|clothes|clothing|look|party|college|lunch|date|occasion|sunny|summer|casual|dress up)\b/.test(q);

    const explicitBudget = extractBudget(q);
    const asksAnyBudget = /\b(any budget|no budget|ignore budget)\b/.test(q);

    if (asksAnyBudget) {
      preferences.budget = null;
      savePreferences();
    }

    const budget =
      explicitBudget !== null
        ? explicitBudget
        : asksAnyBudget
          ? null
          : preferences.budget ?? null;

    if (category) {
      preferences.category = category;
      savePreferences();
    }

    // Keep men-specific and women-specific requests appropriate.
    const mentionsMen = /\b(men'?s|mens|male|guy)\b/.test(q);
    const mentionsWomen = /\b(women'?s|womens|female|ladies)\b/.test(q);

    let candidates = shopxProducts.filter(function (product) {
      if (budget !== null && Number(product.price) > budget) {
        return false;
      }

      if (mentionsMen && product.category === "womens-clothing") {
        return false;
      }

      if (mentionsWomen && product.category === "mens-clothing") {
        return false;
      }

      // A broad outfit request may include clothing, shoes and accessories.
      if (category && !outfitIntent && product.category !== category) {
        return false;
      }

      return true;
    });

    candidates = candidates
      .map(function (product) {
        return {
          product: product,
          score: scoreProduct(product, q)
        };
      })
      .sort(function (a, b) {
        return b.score - a.score ||
          Number(a.product.price) - Number(b.product.price);
      });

    const recommendations = candidates
      .filter(function (item) {
        return item.score > 0;
      })
      .slice(0, 3)
      .map(function (item) {
        return item.product;
      });

    resultsBox.innerHTML = "";

    if (recommendations.length === 0) {
      resultsBox.hidden = true;

      if (budget !== null) {
        addMessage(
          "I couldn't find a suitable match within your saved budget. You can ask me to try another category or say 'show me products with any budget'.",
          "assistant"
        );
      } else {
        addMessage(
          "I couldn't find a close match yet. Try mentioning a product, category, activity or style, such as 'headphones for study' or 'casual outfit'.",
          "assistant"
        );
      }

      return;
    }

    const heading = document.createElement("p");
    heading.className = "shopx-assistant-results-title";
    heading.textContent = "Here are my suggestions";

    const grid = document.createElement("div");
    grid.className = "product-grid";

    recommendations.forEach(function (product) {
      grid.appendChild(shopxCreateCard(product));
    });

    resultsBox.appendChild(heading);
    grid.classList.add("shopx-assistant-products");
    resultsBox.appendChild(grid);
    resultsBox.hidden = false;

    const budgetText =
      budget !== null
        ? " within your budget"
        : "";

    addMessage(
      "I found " + recommendations.length +
      " product" + (recommendations.length === 1 ? "" : "s") +
      " that may suit you" + budgetText +
      ". These are suggestions from the ShopX catalogue. You can add any item to your cart.",
      "assistant"
    );
  }

  function handleQuery(query) {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return;
    }

    addMessage(cleanQuery, "user");
    rememberPreferences(cleanQuery);

    showRecommendations(cleanQuery);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const query = input.value;
    input.value = "";

    handleQuery(query);
  });

  // Example prompts are buttons customers can click.
  root.querySelectorAll("[data-prompt]").forEach(function (button) {
    button.addEventListener("click", function () {
      handleQuery(button.dataset.prompt);
    });
  });

  const savedCategory = preferences.category
    ? categoryNames[preferences.category]
    : null;

  const greeting = savedCategory
    ? "Welcome back! I remember you were exploring " +
      savedCategory +
      ". Tell me what you're looking for today, and I'll use the ShopX catalogue to suggest some matches."
    : "Hey! I'm your ShopXAI shopping assistant. Tell me what you need, your style or your budget, and I'll find matching products from our catalogue.";

  addMessage(greeting, "assistant");
})();

/* =============== END SHOPX ASSISTANT =============== */