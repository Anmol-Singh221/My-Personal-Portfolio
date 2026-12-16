let count = 0;

function addToCart(button) {
  count++;

  let badge = document.getElementById("cart-count");
  if (badge) {
    badge.innerText = count;
  }

  if (button) {
    let originalText = button.innerText;
    button.innerText = "Added ✓";
    button.classList.add("added");

    setTimeout(function () {
      button.innerText = originalText;
      button.classList.remove("added");
    }, 1000);
  }
}

// Filters the existing product cards by category.
// It only shows/hides cards already in the page — it never
// adds or removes any product.
function filterProducts(category, clickedButton) {
  let cards = document.querySelectorAll(".product-card");
  let noResults = document.getElementById("noResults");
  let visibleCount = 0;

  cards.forEach(function (card) {
    let cardCategory = card.getAttribute("data-category");

    if (category === "all" || cardCategory === category) {
      card.classList.remove("hidden");
      visibleCount++;
    } else {
      card.classList.add("hidden");
    }
  });

  // Highlight the active category button
  let buttons = document.querySelectorAll(".category-btn");
  buttons.forEach(function (btn) {
    btn.classList.remove("active");
  });
  clickedButton.classList.add("active");

  // Show a message if a category happens to have zero matches
  if (visibleCount === 0) {
    noResults.classList.remove("hidden");
  } else {
    noResults.classList.add("hidden");
  }
}

function addToCart(button) {
    const card = button.closest(".product-card");

    if (!card) return;

    const name = card.querySelector(".product-name").textContent.trim();
    const priceText = card.querySelector(".product-price").textContent;
    const price = Number(priceText.replace(/[^0-9.]/g, ""));
    const image = card.querySelector(".product-img img").src;

    let cart = JSON.parse(localStorage.getItem("shopxCart") || "[]");

    const existingProduct = cart.find(item => item.name === name);

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            image: image,
            quantity: 1
        });
    }

    localStorage.setItem("shopxCart", JSON.stringify(cart));

    alert(name + " added to cart!");
}
/* =============== SHOPX SMART PRODUCT FINDER =============== */

(function () {
  // Run only when the shop product grid exists.
  const productGrid = document.getElementById("productGrid");

  if (!productGrid) {
    return;
  }

  const purposeSelect = document.getElementById("finderPurpose");
  const budgetSelect = document.getElementById("finderBudget");
  const categorySelect = document.getElementById("finderCategory");

  const findButton = document.getElementById("findProductsBtn");
  const resetButton = document.getElementById("resetFinderBtn");

  const message = document.getElementById("finderMessage");
  const resultsSection = document.getElementById("recommendationSection");
  const resultsGrid = document.getElementById("recommendedGrid");
  const summary = document.getElementById("recommendationSummary");

  // Products that best match each shopping goal.
  const purposeProducts = {
  everyday: [
    "smartphone",
    "classic watch",
    "wireless headphones",
    "oversized cotton t-shirt",
    "smartwatch"
  ],

  study: [
    "laptop",
    "wireless headphones",
    "smartphone",
    "modern desk lamp",
    "portable speaker"
  ],

  travel: [
    "travel bag",
    "urban backpack",
    "smartphone",
    "wireless headphones",
    "everyday handbag"
  ],

  fitness: [
    "running shoes",
    "classic sneakers",
    "wireless headphones"
  ],

  beauty: [
    "perfume",
    "makeup set",
    "skincare set",
    "women's casual dress"
  ]
};
  function getProductDetails(card) {
    const nameElement = card.querySelector(".product-name");
    const priceElement = card.querySelector(".product-price");

    if (!nameElement || !priceElement) {
      return null;
    }

    const name = nameElement.textContent.trim();
    const priceText = priceElement.textContent.trim();

    // Converts a price such as "$80.75" into 80.75.
    const price = Number(priceText.replace(/[^0-9.]/g, ""));

    if (!Number.isFinite(price)) {
      return null;
    }

    return {
      name: name,
      price: price,
      category: card.dataset.category || "other",
      card: card
    };
  }

  function findProducts() {
    const purpose = purposeSelect.value;
    const maxBudget = budgetSelect.value;
    const preferredCategory = categorySelect.value;

    // Read your existing product cards.
    const productCards = Array.from(
      productGrid.querySelectorAll(".product-card")
    );

    const products = productCards
      .map(getProductDetails)
      .filter(Boolean);

    const wantedProducts = purposeProducts[purpose] || [];

    // Filter products by budget/category and give matching
    // shopping-goal products a higher recommendation score.
    const matches = products
      .filter(function (product) {
        const withinBudget =
          maxBudget === "all" || product.price <= Number(maxBudget);

        const categoryMatches =
          preferredCategory === "all" ||
          product.category === preferredCategory;

        return withinBudget && categoryMatches;
      })
      .map(function (product) {
        const productName = product.name.toLowerCase();
        const matchIndex = wantedProducts.indexOf(productName);

        const score =
          matchIndex === -1 ? 0 : wantedProducts.length - matchIndex;

        return {
          ...product,
          score: score
        };
      })
      .sort(function (a, b) {
        // Best goal matches first; lower price breaks ties.
        return b.score - a.score || a.price - b.price;
      });

    // Show the top three matches.
    const recommendations = matches.slice(0, 3);

    resultsGrid.innerHTML = "";

    if (recommendations.length === 0) {
      resultsSection.classList.remove("hidden");
      summary.textContent = "";
      message.textContent =
        "No products match these filters. Try a higher budget or another category.";
      return;
    }

    recommendations.forEach(function (product) {
      // Reuse the existing card design and product button.
      const cardCopy = product.card.cloneNode(true);

      // A product may be hidden by the existing category filter.
      // Make its recommendation copy visible.
      cardCopy.style.display = "";

      resultsGrid.appendChild(cardCopy);
    });

    resultsSection.classList.remove("hidden");

    summary.textContent =
      "We found " + recommendations.length +
      " product" + (recommendations.length === 1 ? "" : "s") +
      " based on your preferences.";

    message.textContent = "Your personalized recommendations are ready!";

    // Scroll to the recommendations after clicking the button.
    resultsSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function resetFinder() {
    purposeSelect.value = "everyday";
    budgetSelect.value = "all";
    categorySelect.value = "all";

    resultsGrid.innerHTML = "";
    summary.textContent = "";
    resultsSection.classList.add("hidden");

    message.textContent =
      "Choose your preferences to discover suitable products.";
  }

  findButton.addEventListener("click", findProducts);
  resetButton.addEventListener("click", resetFinder);
})();

/* =============== END SHOPX SMART PRODUCT FINDER =============== */