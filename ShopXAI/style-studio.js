/* ==========================================
   SHOPX VIRTUAL TRY-ON
   Frontend-only visual prototype
========================================== */

(function () {
  const stage = document.getElementById("tryonStage");

  // Run this feature on pages that contain the try-on section.
  if (!stage) return;

  const shelf = document.getElementById("tryonSearchResults");
  const searchForm = document.getElementById("tryonSearchForm");
  const searchInput = document.getElementById("tryonSearchInput");
  const searchMessage = document.getElementById("tryonSearchMessage");

  const uploadInput = document.getElementById("tryonUploadInput");
  const video = document.getElementById("tryonVideo");
  const photo = document.getElementById("tryonPhoto");
  const placeholder = document.getElementById("tryonPlaceholder");
  const overlay = document.getElementById("tryonGarmentOverlay");

  const startCameraButton = document.getElementById("tryonStartCamera");
  const captureButton = document.getElementById("tryonCapturePhoto");
  const stopCameraButton = document.getElementById("tryonStopCamera");
  const clearPhotoButton = document.getElementById("tryonClearPhoto");

  const selectedProductBox =
    document.getElementById("tryonSelectedProduct");
  const selectedImage = document.getElementById("tryonSelectedImage");
  const selectedName = document.getElementById("tryonSelectedName");
  const selectedPrice = document.getElementById("tryonSelectedPrice");

  const adjustControls =
    document.getElementById("tryonAdjustControls");
  const sizeRange = document.getElementById("tryonSizeRange");
  const positionRange =
    document.getElementById("tryonPositionRange");
  const sizeValue = document.getElementById("tryonSizeValue");
  const positionValue =
    document.getElementById("tryonPositionValue");
  const resetOverlayButton =
    document.getElementById("tryonResetOverlay");

  const status = document.getElementById("tryonStatus");
  const previewMode = document.getElementById("tryonPreviewMode");

  if (
    typeof shopxProducts === "undefined" ||
    !Array.isArray(shopxProducts)
  ) {
    searchMessage.textContent =
      "Products haven't loaded yet. Please check products.js.";
    return;
  }

  // These categories contain items suitable for a fashion preview.
  const tryOnCategories = [
    "mens-clothing",
    "womens-clothing",
    "footwear",
    "bags",
    "accessories"
  ];

  const tryOnProducts = shopxProducts.filter(function (product) {
    return tryOnCategories.includes(product.category);
  });

  const commonWords = new Set([
    "find", "show", "search", "some", "want", "need", "looking",
    "for", "with", "under", "below", "the", "and", "that",
    "this", "from", "your", "shop", "product", "products",
    "please", "try", "wear", "wearing", "me", "my", "buy",
    "a", "an", "to", "of", "on"
  ]);

  let selectedProduct = null;
  let cameraStream = null;
  let currentPhotoUrl = null;
  let sourceActive = false;
  let previewKind = "none";

  // Keep generated colours predictable and limited to this palette.
  const garmentColours = [
    "#38bdf8",
    "#d97757",
    "#7c83d7",
    "#5f9b78",
    "#bd83b8",
    "#d0a14a",
    "#64748b"
  ];

  function formatPrice(price) {
    if (typeof shopxFormatPrice === "function") {
      return shopxFormatPrice(price);
    }

    return "$" + Number(price).toFixed(2);
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function getColour(name) {
    let hash = 0;

    for (let i = 0; i < name.length; i++) {
      hash = (hash + name.charCodeAt(i) * (i + 1)) % 1000;
    }

    return garmentColours[hash % garmentColours.length];
  }

  function getGarmentType(product) {
    const name = product.name.toLowerCase();

    if (/\b(dress|gown)\b/.test(name)) return "dress";

    if (/\b(jeans|trousers|pants|leggings)\b/.test(name)) {
      return "bottoms";
    }

    if (/\b(hoodie|jacket|coat|cardigan)\b/.test(name)) {
      return "outerwear";
    }

    if (product.category === "footwear") return "shoes";
    if (product.category === "bags") return "bag";

    if (/\b(sunglasses|glasses)\b/.test(name)) return "glasses";
    if (/\b(watch|watches)\b/.test(name)) return "watch";
    if (product.category === "accessories") return "accessory";

    return "top";
  }

  // Draw a generic, transparent garment silhouette.
  // It is an illustration, not an AI-rendered clothing image.
  function garmentSVG(type, colour) {
    const opening =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" width="240" height="300">';

    const closing = "</svg>";

    const shapes = {
      top: `
        <path d="M77 40 L97 26 Q120 39 143 26 L163 40
                 L215 78 L187 111 L166 92 L166 252
                 Q120 265 74 252 L74 92 L53 111 L25 78 Z"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".65"
          stroke-width="4" stroke-linejoin="round"/>
        <path d="M97 28 Q120 68 143 28"
          fill="none" stroke="#0f172a" stroke-opacity=".6"
          stroke-width="6"/>
        <path d="M90 115 L85 230 M150 115 L155 230"
          fill="none" stroke="#ffffff" stroke-opacity=".2"
          stroke-width="3"/>
      `,
      outerwear: `
        <path d="M77 45 L97 29 L143 29 L163 45
                 L215 83 L186 115 L166 94 L166 254
                 L74 254 L74 94 L54 115 L25 83 Z"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".65"
          stroke-width="4" stroke-linejoin="round"/>
        <path d="M97 30 L105 75 L120 92 L135 75 L143 30"
          fill="#0f172a" fill-opacity=".55"
          stroke="#ffffff" stroke-opacity=".35" stroke-width="3"/>
        <path d="M120 92 L120 247"
          stroke="#ffffff" stroke-opacity=".6" stroke-width="3"/>
      `,
      dress: `
        <path d="M88 34 L152 34 L162 91
                 L198 263 Q120 283 42 263
                 L78 91 Z"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".65"
          stroke-width="4" stroke-linejoin="round"/>
        <path d="M88 35 Q120 62 152 35"
          fill="none" stroke="#0f172a" stroke-opacity=".55"
          stroke-width="5"/>
        <path d="M66 177 Q120 193 174 177"
          fill="none" stroke="#ffffff" stroke-opacity=".3"
          stroke-width="3"/>
      `,
      bottoms: `
        <path d="M55 30 L185 30 L175 108
                 L160 270 L119 270 L112 125
                 L103 270 L61 270 L65 108 Z"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".6"
          stroke-width="4" stroke-linejoin="round"/>
        <path d="M112 55 L120 110 L128 55"
          fill="none" stroke="#0f172a" stroke-opacity=".55"
          stroke-width="4"/>
      `,
      shoes: `
        <path d="M36 166 Q66 166 82 130
                 L121 157 Q145 182 181 183
                 Q210 188 216 211 L214 232
                 L34 232 Q19 222 24 204 Z"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".7"
          stroke-width="4" stroke-linejoin="round"/>
        <path d="M27 214 Q115 226 216 213"
          fill="none" stroke="#0f172a" stroke-width="7"/>
        <path d="M98 171 L119 191 M114 178 L136 195"
          stroke="#ffffff" stroke-opacity=".65" stroke-width="4"/>
      `,
      bag: `
        <path d="M58 88 Q58 55 91 55 L149 55 Q182 55 182 88
                 L198 251 Q120 273 42 251 Z"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".65"
          stroke-width="4" stroke-linejoin="round"/>
        <path d="M82 88 L82 74 Q82 23 120 23
                 Q158 23 158 74 L158 88"
          fill="none" stroke="${colour}" stroke-width="14"/>
        <path d="M69 154 L171 154"
          stroke="#ffffff" stroke-opacity=".3" stroke-width="4"/>
      `,
      glasses: `
        <g fill="${colour}" stroke="#ffffff" stroke-width="6">
          <path d="M23 94 Q59 82 99 96 L93 147
                   Q60 177 37 149 Z"/>
          <path d="M141 96 Q181 82 217 94 L203 149
                   Q180 177 147 147 Z"/>
          <path d="M99 108 Q120 93 141 108"
            fill="none" stroke-width="7"/>
        </g>
      `,
      watch: `
        <rect x="93" y="12" width="54" height="276"
          rx="20" fill="${colour}" fill-opacity=".72"/>
        <rect x="63" y="73" width="114" height="153"
          rx="24" fill="#0f172a" stroke="${colour}" stroke-width="9"/>
        <circle cx="120" cy="150" r="39"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".75"
          stroke-width="4"/>
        <path d="M120 123 L120 151 L141 163"
          fill="none" stroke="#0f172a" stroke-width="5"
          stroke-linecap="round"/>
      `,
      accessory: `
        <path d="M120 27 Q80 70 76 122
                 Q76 177 120 225 Q164 177 164 122
                 Q160 70 120 27 Z"
          fill="${colour}" stroke="#ffffff" stroke-opacity=".65"
          stroke-width="5"/>
        <circle cx="120" cy="119" r="23"
          fill="#ffffff" fill-opacity=".2"/>
      `
    };

    return opening + (shapes[type] || shapes.top) + closing;
  }

  function defaultPosition(type) {
    const positions = {
      top:      { left: 29, top: 22, size: 42 },
      outerwear:{ left: 27, top: 20, size: 46 },
      dress:    { left: 29, top: 18, size: 42 },
      bottoms:  { left: 32, top: 43, size: 36 },
      shoes:    { left: 32, top: 67, size: 36 },
      bag:      { left: 33, top: 42, size: 35 },
      glasses:  { left: 35, top: 20, size: 30 },
      watch:    { left: 40, top: 38, size: 22 },
      accessory:{ left: 34, top: 36, size: 30 }
    };

    return positions[type] || positions.top;
  }

  function updateOverlayVisibility() {
    const shouldShow = Boolean(selectedProduct && sourceActive);

    overlay.hidden = !shouldShow;
    placeholder.hidden = sourceActive;
    adjustControls.hidden = !selectedProduct;

    if (selectedProduct && !sourceActive) {
      setStatus("Now upload a photo or start your camera to see the preview.");
    }
  }

  function selectProduct(product) {
    selectedProduct = product;

    selectedImage.src = product.image;
    selectedImage.alt = product.name;
    selectedName.textContent = product.name;
    selectedPrice.textContent = formatPrice(product.price);
    selectedProductBox.hidden = false;

    const type = getGarmentType(product);
    const position = defaultPosition(type);

    overlay.innerHTML = garmentSVG(type, getColour(product.name));
    overlay.style.left = position.left + "%";
    overlay.style.top = position.top + "%";
    overlay.style.width = position.size + "%";

    sizeRange.value = position.size;
    positionRange.value = position.top;
    sizeValue.textContent = position.size + "%";
    positionValue.textContent = position.top + "%";

    previewMode.textContent = "GARMENT PREVIEW";
    updateOverlayVisibility();

    setStatus(
      product.name + " selected. Move the illustration over the relevant area of your image."
    );
  }

  function renderSearchResults(products) {
    shelf.replaceChildren();

    if (products.length === 0) {
      shelf.hidden = true;
      searchMessage.textContent =
        "No matches found. Try searching for a t-shirt, dress, jeans, jacket, bag or shoes.";
      return;
    }

    searchMessage.textContent =
      products.length + " matching item" +
      (products.length === 1 ? "" : "s") + " found.";

    products.forEach(function (product) {
      const card = makeElement("div", "tryon-result-card");

      const image = makeElement("img");
      image.src = product.image;
      image.alt = product.name;
      image.loading = "lazy";

      const info = makeElement("div", "tryon-result-info");
      info.append(
        makeElement("h4", "", product.name),
        makeElement("p", "", formatPrice(product.price))
      );

      const button = makeElement(
        "button",
        "tryon-select-product",
        "Try This"
      );

      button.type = "button";
      button.addEventListener("click", function () {
        selectProduct(product);
      });

      card.append(image, info, button);
      shelf.appendChild(card);
    });

    shelf.hidden = false;
  }

  function searchProducts(query) {
    const words = query.toLowerCase()
      .match(/[a-z0-9]+/g) || [];

    const usefulWords = words.filter(function (word) {
      return word.length > 1 && !commonWords.has(word);
    });

    if (usefulWords.length === 0) {
      renderSearchResults(tryOnProducts.slice(0, 6));
      return;
    }

    const results = tryOnProducts
      .map(function (product) {
        const searchable = (
          product.name + " " +
          (product.categoryLabel || "") + " " +
          product.category
        ).toLowerCase();

        let score = 0;

        usefulWords.forEach(function (word) {
          if (searchable.includes(word)) score += 1;
        });

        if (product.name.toLowerCase().includes(query.toLowerCase())) {
          score += 4;
        }

        return { product: product, score: score };
      })
      .filter(function (item) {
        return item.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .slice(0, 8)
      .map(function (item) {
        return item.product;
      });

    renderSearchResults(results);
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    searchProducts(searchInput.value.trim());
  });

  document.querySelectorAll("[data-tryon-query]").forEach(
    function (button) {
      button.addEventListener("click", function () {
        const query = button.dataset.tryonQuery;
        searchInput.value = query;
        searchProducts(query);
      });
    }
  );

  // Drag the garment over the visible picture.
  let dragState = null;

  overlay.addEventListener("pointerdown", function (event) {
    if (!selectedProduct || !sourceActive) return;

    event.preventDefault();

    const stageRect = stage.getBoundingClientRect();
    const overlayRect = overlay.getBoundingClientRect();

    dragState = {
      startX: event.clientX,
      startY: event.clientY,
      startLeft: parseFloat(overlay.style.left) || 0,
      startTop: parseFloat(overlay.style.top) || 0,
      stageWidth: stageRect.width,
      stageHeight: stageRect.height,
      overlayWidth: overlayRect.width,
      overlayHeight: overlayRect.height
    };

    overlay.setPointerCapture(event.pointerId);
  });

  overlay.addEventListener("pointermove", function (event) {
    if (!dragState) return;

    const deltaX =
      (event.clientX - dragState.startX) /
      dragState.stageWidth * 100;

    const deltaY =
      (event.clientY - dragState.startY) /
      dragState.stageHeight * 100;

    const maximumLeft = Math.max(
      0,
      100 - dragState.overlayWidth / dragState.stageWidth * 100
    );

    const maximumTop = Math.max(
      0,
      100 - dragState.overlayHeight / dragState.stageHeight * 100
    );

    const left = Math.min(
      maximumLeft,
      Math.max(0, dragState.startLeft + deltaX)
    );

    const top = Math.min(
      maximumTop,
      Math.max(0, dragState.startTop + deltaY)
    );

    overlay.style.left = left + "%";
    overlay.style.top = top + "%";

    positionRange.value = Math.round(top);
    positionValue.textContent = Math.round(top) + "%";
  });

  function stopDragging(event) {
    if (!dragState) return;
    dragState = null;

    if (overlay.hasPointerCapture &&
        overlay.hasPointerCapture(event.pointerId)) {
      overlay.releasePointerCapture(event.pointerId);
    }
  }

  overlay.addEventListener("pointerup", stopDragging);
  overlay.addEventListener("pointercancel", stopDragging);

  sizeRange.addEventListener("input", function () {
    overlay.style.width = sizeRange.value + "%";
    sizeValue.textContent = sizeRange.value + "%";
  });

  positionRange.addEventListener("input", function () {
    overlay.style.top = positionRange.value + "%";
    positionValue.textContent = positionRange.value + "%";
  });

  resetOverlayButton.addEventListener("click", function () {
    if (!selectedProduct) return;

    const position = defaultPosition(getGarmentType(selectedProduct));

    overlay.style.left = position.left + "%";
    overlay.style.top = position.top + "%";
    overlay.style.width = position.size + "%";

    sizeRange.value = position.size;
    positionRange.value = position.top;

    sizeValue.textContent = position.size + "%";
    positionValue.textContent = position.top + "%";

    setStatus("Garment position reset.");
  });

  function releaseCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach(function (track) {
        track.stop();
      });
    }

    cameraStream = null;
    video.srcObject = null;
    captureButton.hidden = true;
    stopCameraButton.hidden = true;
  }

  startCameraButton.addEventListener("click", async function () {
    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {
      setStatus(
        "Camera access isn't available here. Open the site using HTTPS or localhost, or upload a photo instead."
      );
      return;
    }

    try {
      releaseCamera();

      if (currentPhotoUrl) {
        URL.revokeObjectURL(currentPhotoUrl);
        currentPhotoUrl = null;
      }

      photo.removeAttribute("src");
      photo.hidden = true;
      video.hidden = false;
      placeholder.hidden = true;
      sourceActive = true;
      previewKind = "camera";

      updateOverlayVisibility();
      setStatus("Requesting camera permission...");

      cameraStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 720 },
          height: { ideal: 960 }
        }
      });

      video.srcObject = cameraStream;
      await video.play();

      captureButton.hidden = false;
      stopCameraButton.hidden = false;

      previewMode.textContent = "LIVE CAMERA";
      setStatus(
        "Camera is active. Choose a garment, then drag its illustration to position it."
      );
    } catch (error) {
      releaseCamera();
      sourceActive = false;
      previewKind = "none";
      video.hidden = true;
      placeholder.hidden = false;
      updateOverlayVisibility();

      setStatus(
        "Unable to open the camera. Check your browser permission or upload a photo instead."
      );
    }
  });

  captureButton.addEventListener("click", function () {
    if (!cameraStream ||
        !video.videoWidth ||
        !video.videoHeight) {
      setStatus("Wait until the camera preview is ready.");
      return;
    }

    const captureCanvas = document.createElement("canvas");
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;

    const context = captureCanvas.getContext("2d");

    if (!context) {
      setStatus("Unable to capture an image in this browser.");
      return;
    }

    context.drawImage(
      video, 0, 0,
      captureCanvas.width,
      captureCanvas.height
    );

    photo.src = captureCanvas.toDataURL("image/jpeg", 0.9);
    photo.hidden = false;
    video.hidden = true;

    releaseCamera();

    sourceActive = true;
    previewKind = "capture";
    previewMode.textContent = "CAPTURED PHOTO";

    updateOverlayVisibility();

    setStatus(
      "Photo captured. You can now adjust the garment over your image."
    );
  });

  stopCameraButton.addEventListener("click", function () {
    releaseCamera();

    sourceActive = false;
    previewKind = "none";

    video.hidden = true;
    placeholder.hidden = false;
    overlay.hidden = true;

    previewMode.textContent = "PREVIEW MODE";

    setStatus(
      "Camera stopped. Upload a photo or start the camera again."
    );
  });

  uploadInput.addEventListener("change", function () {
    const file = uploadInput.files && uploadInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setStatus("Please select an image file.");
      return;
    }

    // Avoid unnecessarily large files in this browser-only prototype.
    if (file.size > 12 * 1024 * 1024) {
      setStatus("Please choose an image smaller than 12 MB.");
      uploadInput.value = "";
      return;
    }

    releaseCamera();

    if (currentPhotoUrl) {
      URL.revokeObjectURL(currentPhotoUrl);
    }

    currentPhotoUrl = URL.createObjectURL(file);

    photo.onload = function () {
      sourceActive = true;
      previewKind = "upload";
      photo.hidden = false;
      video.hidden = true;
      placeholder.hidden = true;

      previewMode.textContent = "UPLOADED PHOTO";

      updateOverlayVisibility();

      setStatus(
        "Photo ready. Select a garment and position its illustration over your image."
      );
    };

    photo.onerror = function () {
      sourceActive = false;
      photo.hidden = true;
      placeholder.hidden = false;

      setStatus("This image couldn't be displayed. Try another photo.");
    };

    photo.src = currentPhotoUrl;
  });

  clearPhotoButton.addEventListener("click", function () {
    releaseCamera();

    if (currentPhotoUrl) {
      URL.revokeObjectURL(currentPhotoUrl);
      currentPhotoUrl = null;
    }

    photo.onload = null;
    photo.onerror = null;
    photo.removeAttribute("src");
    photo.hidden = true;
    video.hidden = true;
    uploadInput.value = "";

    sourceActive = false;
    previewKind = "none";

    placeholder.hidden = false;
    overlay.hidden = true;
    previewMode.textContent = "PREVIEW MODE";

    setStatus(
      selectedProduct
        ? "Photo cleared. Upload another photo or start the camera."
        : "Preview cleared. Select a garment and add your photo or camera."
    );
  });

  // Show selected clothing only if the preview has an image/video source.
  updateOverlayVisibility();

  // Initial search results stay hidden to keep the controls compact.
  shelf.hidden = true;

  // Camera permission is requested only after the user clicks Start.
  // Stop camera when the page is left.
  window.addEventListener("pagehide", releaseCamera);

  // Note: uploaded photos aren't sent to a server or saved in localStorage.
})();