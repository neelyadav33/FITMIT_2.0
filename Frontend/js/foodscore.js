/* FITMIT Food Scan
   Barcode lookup, nutrition display and the independent FITMIT 100-point score.
   Product data comes from the public product database; score is calculated here.
*/
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const input = $("barcodeInput");
  const button = $("scanButton");
  const status = $("statusMessage");
  const emptyState = $("emptyState");
  const resultCard = $("resultCard");

  const nutrientDefinitions = [
    { key: "energy", label: "Energy", icon: "ϟ", unit: "kcal", field: "energy" },
    { key: "protein", label: "Protein", icon: "◉", unit: "g", field: "protein" },
    { key: "carbs", label: "Carbohydrates", icon: "≋", unit: "g", field: "carbs" },
    { key: "sugars", label: "Total sugars", icon: "⬡", unit: "g", field: "sugars" },
    { key: "fat", label: "Total fat", icon: "◌", unit: "g", field: "fat" },
    { key: "saturatedFat", label: "Saturated fat", icon: "◍", unit: "g", field: "saturatedFat" },
    { key: "fibre", label: "Fibre", icon: "♧", unit: "g", field: "fibre" },
    { key: "salt", label: "Salt", icon: "♜", unit: "g", field: "salt" }
  ];

  function showStatus(message, type = "") {
    status.textContent = message;
    status.className = `status-message ${type}`.trim();
    status.hidden = !message;
  }

  function getNumber(object, keys) {
    for (const key of keys) {
      const value = object ? object[key] : null;
      if (value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value))) {
        return Number(value);
      }
    }
    return null;
  }

  function firstText(...values) {
    for (const value of values) {
      if (typeof value === "string" && value.trim()) return value.trim();
      if (Array.isArray(value) && value.length) return value.join(", ");
    }
    return "";
  }

  function cleanList(value) {
    if (!value) return "";
    if (Array.isArray(value)) return value.filter(Boolean).join(", ");
    return String(value).trim();
  }

  function detectDrink(product) {
    const categoryText = [
      ...(Array.isArray(product.categories_tags) ? product.categories_tags : []),
      ...(Array.isArray(product.categories_hierarchy) ? product.categories_hierarchy : []),
      product.categories || "",
      product.product_name || ""
    ].join(" ").toLowerCase();
    return /beverage|drink|soda|soft drink|juice|water|tea|coffee|energy drink|milk drink|kombucha|infusion/.test(categoryText);
  }

  function extractNutrition(product) {
    const n = product.nutriments || {};
    const energyKcal = getNumber(n, ["energy-kcal_100g", "energy-kcal_value"]);
    const energyKj = getNumber(n, ["energy-kj_100g", "energy-kj_value"]);
    const salt = getNumber(n, ["salt_100g", "salt_value"]);
    const sodiumG = getNumber(n, ["sodium_100g", "sodium_value"]);
    return {
      energy: energyKcal !== null ? energyKcal : (energyKj !== null ? energyKj / 4.184 : null),
      protein: getNumber(n, ["proteins_100g", "proteins_value"]),
      carbs: getNumber(n, ["carbohydrates_100g", "carbohydrates_value"]),
      sugars: getNumber(n, ["sugars_100g", "sugars_value"]),
      fat: getNumber(n, ["fat_100g", "fat_value"]),
      saturatedFat: getNumber(n, ["saturated-fat_100g", "saturated-fat_value"]),
      fibre: getNumber(n, ["fiber_100g", "fiber_value"]),
      salt: salt !== null ? salt : (sodiumG !== null ? sodiumG * 2.5 : null),
      sodium: sodiumG !== null ? sodiumG * 1000 : (salt !== null ? salt * 400 : null)
    };
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function subtractPenalty(value, threshold, maxPenalty, scale) {
    if (value === null || value <= threshold) return 0;
    return Math.min(maxPenalty, ((value - threshold) / scale) * (maxPenalty / (maxPenalty / scale)));
  }

  // Transparent custom comparison score, not an official nutrition grade.
  // Core metrics: energy, sugar, saturated fat, and salt. Missing fields are not guessed.
  function calculateFitmitScore(n) {
    const core = [n.energy, n.sugars, n.saturatedFat, n.salt];
    const availableCore = core.filter(v => v !== null && Number.isFinite(v)).length;
    if (availableCore < 3) {
      return { score: null, reason: "Not enough nutrition data to calculate a reliable FITMIT score." };
    }

    let score = 100;
    const penalties = [
      { value: n.energy, threshold: 100, per: 0.045, cap: 25 },
      { value: n.sugars, threshold: 5, per: 1.0, cap: 30 },
      { value: n.saturatedFat, threshold: 1.5, per: 2.2, cap: 20 },
      { value: n.salt, threshold: 0.3, per: 18, cap: 20 }
    ];
    for (const item of penalties) {
      if (item.value !== null) score -= Math.min(item.cap, Math.max(0, item.value - item.threshold) * item.per);
    }
    if (n.fibre !== null) score += Math.min(8, n.fibre * 1.5);
    if (n.protein !== null) score += Math.min(7, n.protein * 0.7);
    return { score: Math.round(clamp(score, 0, 100)), reason: "" };
  }

  function ratingFor(score) {
    if (score >= 85) return { stars: 5, title: "Excellent balance", className: "" };
    if (score >= 70) return { stars: 4, title: "Good choice", className: "" };
    if (score >= 55) return { stars: 3, title: "Moderate choice", className: "moderate" };
    if (score >= 40) return { stars: 2, title: "Limit occasionally", className: "moderate" };
    return { stars: 1, title: "Check the nutrition", className: "low" };
  }

  function formatValue(value, unit, decimals = 1) {
    if (value === null || !Number.isFinite(value)) return "Unavailable";
    const rounded = Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
    return `${rounded.toLocaleString("en-IN", { maximumFractionDigits: decimals })} ${unit}`.trim();
  }

  function setText(id, value, fallback = "Not provided on the product record.") {
    $(id).textContent = value || fallback;
  }

  function renderNutrition(n) {
    const grid = $("nutritionGrid");
    grid.replaceChildren();
    const definitions = [
      { label: "Energy", icon: "ϟ", value: n.energy, unit: "kcal", decimals: 0 },
      { label: "Protein", icon: "◉", value: n.protein, unit: "g", decimals: 1 },
      { label: "Carbohydrates", icon: "≋", value: n.carbs, unit: "g", decimals: 1 },
      { label: "Total sugars", icon: "⬡", value: n.sugars, unit: "g", decimals: 1 },
      { label: "Total fat", icon: "◌", value: n.fat, unit: "g", decimals: 1 },
      { label: "Saturated fat", icon: "◍", value: n.saturatedFat, unit: "g", decimals: 1 },
      { label: "Fibre", icon: "♧", value: n.fibre, unit: "g", decimals: 1 },
      { label: "Salt", icon: "♜", value: n.salt, unit: "g", decimals: 2 }
    ];
    for (const item of definitions) {
      const card = document.createElement("div");
      card.className = "nutrient-card";
      const icon = document.createElement("span");
      icon.className = "nutrient-icon";
      icon.textContent = item.icon;
      const copy = document.createElement("div");
      const label = document.createElement("div");
      label.className = "nutrient-label";
      label.textContent = item.label;
      const value = document.createElement("div");
      value.className = "nutrient-value";
      value.textContent = formatValue(item.value, item.unit, item.decimals);
      copy.append(label, value);
      card.append(icon, copy);
      grid.append(card);
    }
  }

function renderScore(product) {
  const grade = firstText(
    product.nutriscore_grade,
    product.nutrition_grade_fr
  ).toUpperCase();

  const ratingByGrade = {
    A: { stars: 5, title: "Excellent", className: "" },
    B: { stars: 4, title: "Good", className: "" },
    C: { stars: 3, title: "Moderate", className: "moderate" },
    D: { stars: 2, title: "Poor", className: "moderate" },
    E: { stars: 1, title: "Very poor", className: "low" }
  };

  const starsEl = $("starRating");
  const badge = $("scoreBadge");
  const scoreValue = $("scoreValue");
  const gradeLabel = $("scoreGradeLabel");

  badge.className = "score-badge";
  starsEl.replaceChildren();

  if (!ratingByGrade[grade]) {
    scoreValue.textContent = "—";
    gradeLabel.textContent = "Grade unavailable";
    starsEl.textContent = "☆☆☆☆☆";
    starsEl.setAttribute("aria-label", "Product grade unavailable");
    badge.textContent = "No grade available";
    badge.classList.add("moderate");
    setText(
      "scoreSummary",
      "This product has no recognised A–E grade in its available product record. Check its package label."
    );
    return;
  }

  const rating = ratingByGrade[grade];

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement("span");
    star.textContent = i <= rating.stars ? "★" : "☆";

    if (i <= rating.stars) {
      star.className = "filled";
    }

    starsEl.append(star);
  }

  scoreValue.textContent = "";
  gradeLabel.textContent = `Grade ${grade}`;
  starsEl.setAttribute(
    "aria-label",
    `Grade ${grade}, ${rating.stars} out of 5 stars`
  );

  badge.textContent = rating.title;

  if (rating.className) {
    badge.classList.add(rating.className);
  }

  setText(
    "scoreSummary",
    `FITMIT displays ${rating.stars} out of 5 stars based on the product's available grade (${grade}).`
  );
}

  function renderProduct(product, barcode) {
    const name = firstText(product.product_name, product.product_name_en, product.generic_name, "Unnamed product");
    const brand = firstText(product.brands, product.brand_owner, "Brand not listed");
    const quantity = firstText(product.product_quantity, product.quantity, "");
    const imageUrl = firstText(product.image_front_url, product.image_url, product.image_small_url);
    const drink = detectDrink(product);
    const nutrition = extractNutrition(product);

    $("productName").textContent = name;
    $("productMeta").textContent = `${brand}  •  Barcode: ${barcode}${quantity ? `  •  ${quantity}` : ""}`;
    $("nutritionBasis").textContent = drink ? "Per 100 ml (when listed)" : "Per 100 g";
    const image = $("productImage");
    const fallback = $("imageFallback");
    image.onerror = () => {
      image.hidden = true;
      fallback.hidden = false;
    };
    if (imageUrl) {
      image.src = imageUrl;
      image.alt = `${name} product packaging`;
      image.hidden = false;
      fallback.hidden = true;
    } else {
      image.removeAttribute("src");
      image.hidden = true;
      fallback.hidden = false;
    }

    renderNutrition(nutrition);
    renderScore(product);

    const ingredients = firstText(product.ingredients_text, product.ingredients_text_en, cleanList(product.ingredients));
    const allergens = firstText(product.allergens, cleanList(product.allergens_tags), cleanList(product.allergens_hierarchy));
    setText("ingredientsText", ingredients);
    setText("allergensText", allergens);

    const details = [
      ["Brand", brand],
      ["Product type", firstText(product.categories, product.main_category, "Not classified")],
      ["Net quantity", quantity || "Not provided"],
      ["Packaging", firstText(product.packaging, "Not provided")],
      ["Country", firstText(product.countries, "Not provided")]
    ];
    const detailsEl = $("productDetails");
    detailsEl.replaceChildren();
    for (const [label, value] of details) {
      const line = document.createElement("span");
      line.className = "detail-line";
      line.textContent = `${label}: ${value}`;
      detailsEl.append(line);
    }

    emptyState.hidden = true;
    resultCard.hidden = false;
    showStatus("Product information loaded.", "success");
  }

  async function lookupProduct() {
    const barcode = input.value.trim().replace(/\s+/g, "");
    if (!/^\d{8,14}$/.test(barcode)) {
      showStatus("Enter a valid barcode containing 8–14 digits.", "error");
      input.focus();
      return;
    }

    button.disabled = true;
    button.querySelector("span:last-child").textContent = "Loading…";
    showStatus("Looking up product information…");
    resultCard.hidden = true;

    try {
      const fields = [
        "code", "status", "product_name", "product_name_en", "generic_name", "brands",
        "brand_owner", "quantity", "product_quantity", "categories", "categories_tags",
        "categories_hierarchy", "main_category", "image_front_url", "image_url", "image_small_url",
        "ingredients_text", "ingredients_text_en", "ingredients", "allergens", "allergens_tags",
        "allergens_hierarchy", "packaging", "countries", "nutriments" "nutriscore_grade", "nutrition_grade_fr"
      ].join(",");
      const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${encodeURIComponent(fields)}`;
      const response = await fetch(url, { headers: { "Accept": "application/json" } });
      if (!response.ok) throw new Error("The product service could not be reached. Please try again.");
      const data = await response.json();

      if (Number(data.status) !== 1 || !data.product) {
        emptyState.hidden = false;
        showStatus("We couldn't find a product for this barcode. Check the digits or try another product.", "error");
        return;
      }
      renderProduct(data.product, barcode);
    } catch (error) {
      showStatus(error && error.message ? error.message : "Something went wrong while looking up this barcode. Try again.", "error");
    } finally {
      button.disabled = false;
      button.querySelector("span:last-child").textContent = "Get Product Info";
    }
  }

  button.addEventListener("click", lookupProduct);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") lookupProduct();
  });
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 14);
  });
})();
