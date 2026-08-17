import { generateProductCard, generateLoadingSpinner } from "./components.js";

export class ProductScanner {
  // هنعمل constructor اول معمل new ال constructor يشتغل علطول
  constructor(app) {
    this.app = app;
    this.products = [];
    this.currentNutriScore = "";
    this.currentCategory = "";
  }

  async init() {
    this._bindEvents();
    await this._loadCategories();
  }

  _bindEvents() {
    document.getElementById("search-product-btn")?.addEventListener("click", () => this._handleSearch());
    document.getElementById("product-search-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this._handleSearch();
    });

    document.getElementById("lookup-barcode-btn")?.addEventListener("click", () => this._handleBarcodeLookup());
    document.getElementById("barcode-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this._handleBarcodeLookup();
    });

    document.querySelectorAll(".nutri-score-filter").forEach((btn) => {
      btn.addEventListener("click", () => this._handleNutriScoreFilter(btn.dataset.grade));
    });

    document.addEventListener("click", (e) => {
      const addBtn = e.target.closest(".add-product-btn");
      if (addBtn) {
        const barcode = addBtn.dataset.barcode;
        const product = this.products.find((p) => p.barcode === barcode);
        if (product) {
          this.app.state.addProductToLog(product);
          if (typeof Swal !== "undefined") {
            Swal.fire({
              icon: "success",
              title: "Product Logged!",
              text: `${product.name} has been added to your food log.`,
              confirmButtonColor: "#10b981",
              timer: 2000,
              showConfirmButton: false,
            });
          } else {
            alert(`${product.name} has been added to your food log!`);
          }
        }
      }

      const categoryBtn = e.target.closest(".product-category-btn");
      if (categoryBtn) {
        this._handleCategoryClick(categoryBtn.dataset.category);
      }
    });
  }

  async _loadCategories() {
    const container = document.getElementById("product-categories");
    if (!container) return;

    try {
      const data = await this.app.api.product._fetch("/products/categories");
      const rawCategories = data.results || [];

      const colorMap = {
        snacks: { bg: "#d1fae5", text: "#065f46", hover: "#a7f3d0" },
        beverages: { bg: "#dbeafe", text: "#1e40af", hover: "#bfdbfe" },
        dairies: { bg: "#ffe4e6", text: "#9f1239", hover: "#fecdd3" },
        cheeses: { bg: "#ffe4e6", text: "#9f1239", hover: "#fecdd3" },
        yogurts: { bg: "#fce7f3", text: "#9d174d", hover: "#fbcfe8" },
        chocolates: { bg: "#fde68a", text: "#78350f", hover: "#fcd34d" },
        biscuits: { bg: "#ffedd5", text: "#9a3412", hover: "#fed7aa" },
        "ice-creams": { bg: "#e0e7ff", text: "#3730a3", hover: "#c7d2fe" },
        "breakfast-cereals": { bg: "#fef3c7", text: "#92400e", hover: "#fde68a" },
        breads: { bg: "#fef9c3", text: "#854d0e", hover: "#fef08a" },
      };
      const iconMap = {
        snacks: "fa-cookie",
        beverages: "fa-glass-water",
        dairies: "fa-cheese",
        cheeses: "fa-cheese",
        yogurts: "fa-mug-hot",
        chocolates: "fa-cookie-bite",
        biscuits: "fa-cookie",
        "ice-creams": "fa-ice-cream",
        "breakfast-cereals": "fa-wheat-awn",
        breads: "fa-bread-slice",
      };
      const defaultColor = { bg: "#d1fae5", text: "#065f46", hover: "#a7f3d0" };

      container.innerHTML = rawCategories
        .slice(0, 10)
        .map((cat) => {
          const catId = cat.id || "";
          const catName = cat.name || catId;
          const style = colorMap[catId] || defaultColor;
          const icon = iconMap[catId] || "fa-utensils";
          return `<button class="product-category-btn px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all" style="background-color:${style.bg};color:${style.text};" data-category="${catId}" onmouseover="this.style.backgroundColor='${style.hover}'" onmouseout="this.style.backgroundColor='${style.bg}'">
            <i class="fa-solid ${icon} mr-1.5"></i>${catName}
          </button>`;
        })
        .join("");
    } catch (error) {
      console.error("Failed to load product categories:", error);
    }
  }

  async _handleCategoryClick(category) {
    this.currentCategory = category;
    this.currentNutriScore = "";

    const grid = document.getElementById("products-grid");
    const countEl = document.getElementById("products-count");
    if (grid) grid.innerHTML = generateLoadingSpinner();
    if (countEl) countEl.textContent = `Loading ${category}...`;

    try {
      const data = await this.app.api.product._fetch(
        `/products/category/${encodeURIComponent(category)}`
      );
      this.products = (data.results || []).map((p) => this.app.api.product._parseProduct(p));
      this._renderProducts();
    } catch (error) {
      console.error("Category fetch error:", error);
      this.products = [];
      this._renderProducts();
    }
  }

  async _handleSearch() {
    const input = document.getElementById("product-search-input");
    const query = input?.value?.trim();
    if (!query) return;

    this.currentCategory = "";
    this.currentNutriScore = "";

    const grid = document.getElementById("products-grid");
    const countEl = document.getElementById("products-count");
    if (grid) grid.innerHTML = generateLoadingSpinner();
    if (countEl) countEl.textContent = "Searching...";

    this.products = await this.app.api.product.searchByName(query);
    this._renderProducts();
  }

  async _handleBarcodeLookup() {
    const input = document.getElementById("barcode-input");
    const barcode = input?.value?.trim();
    if (!barcode) return;

    this.currentCategory = "";
    this.currentNutriScore = "";

    const grid = document.getElementById("products-grid");
    const countEl = document.getElementById("products-count");
    if (grid) grid.innerHTML = generateLoadingSpinner();
    if (countEl) countEl.textContent = "Looking up...";

    const product = await this.app.api.product.getByBarcode(barcode);
    this.products = product ? [product] : [];
    this._renderProducts();
  }

  _handleNutriScoreFilter(grade) {
    this.currentNutriScore = grade;
    document.querySelectorAll(".nutri-score-filter").forEach((btn) => {
      if (btn.dataset.grade === grade) {
        btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-emerald-600 text-white";
      } else {
        const baseClasses = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all ";
        const colorMap = {
          "": "bg-gray-200 text-gray-700 hover:bg-gray-300",
          a: "bg-green-100 text-green-700 hover:bg-green-200",
          b: "bg-lime-100 text-lime-700 hover:bg-lime-200",
          c: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200",
          d: "bg-orange-100 text-orange-700 hover:bg-orange-200",
          e: "bg-red-100 text-red-700 hover:bg-red-200",
        };
        btn.className = baseClasses + (colorMap[btn.dataset.grade] || colorMap[""]);
      }
    });
    this._renderProducts();
  }

  _renderProducts() {
    const grid = document.getElementById("products-grid");
    const countEl = document.getElementById("products-count");

    let filtered = this.products;
    if (this.currentNutriScore) {
      filtered = this.products.filter((p) => p.nutriscore === this.currentNutriScore);
    }

    if (grid) {
      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <i class="fa-solid fa-barcode text-gray-400 text-2xl"></i>
            </div>
            <p class="text-gray-500 text-lg">No products found</p>
            <p class="text-gray-400 text-sm mt-2">Try searching for a different product</p>
          </div>
        `;
      } else {
        grid.innerHTML = filtered
          .map(
            (p) => `
          <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${p.barcode}">
            <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
              ${p.image ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${p.image}" alt="${p.name}" loading="lazy"/>` : '<i class="fa-solid fa-box text-gray-300 text-4xl"></i>'}
              ${p.nutriscore ? `<div class="absolute top-2 left-2 text-white text-xs font-bold px-2 py-1 uppercase" style="${this._getNutriScoreColor(p.nutriscore)}">Nutri-Score ${p.nutriscore.toUpperCase()}</div>` : ""}
            </div>
            <div class="p-4">
              <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${p.brand}</p>
              <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${p.name}</h3>
              <div class="grid grid-cols-4 gap-1 text-center mb-3">
                <div class="bg-emerald-50 rounded p-1.5">
                  <p class="text-xs font-bold text-emerald-700">${Math.round(p.protein)}g</p>
                  <p class="text-[10px] text-gray-500">Protein</p>
                </div>
                <div class="bg-blue-50 rounded p-1.5">
                  <p class="text-xs font-bold text-blue-700">${Math.round(p.carbs)}g</p>
                  <p class="text-[10px] text-gray-500">Carbs</p>
                </div>
                <div class="bg-purple-50 rounded p-1.5">
                  <p class="text-xs font-bold text-purple-700">${Math.round(p.fat)}g</p>
                  <p class="text-[10px] text-gray-500">Fat</p>
                </div>
                <div class="bg-orange-50 rounded p-1.5">
                  <p class="text-xs font-bold text-orange-700">${Math.round(p.calories)}</p>
                  <p class="text-[10px] text-gray-500">Cal</p>
                </div>
              </div>
              <button class="add-product-btn w-full px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-all" data-barcode="${p.barcode}">
                <i class="fa-solid fa-plus mr-1"></i>Add to Food Log
              </button>
            </div>
          </div>
        `
          )
          .join("");
      }
    }

    if (countEl) {
      countEl.textContent = filtered.length > 0 ? `${filtered.length} products found` : "Search for products to see results";
    }
  }

  _getNutriScoreColor(grade) {
    const colors = {
      a: "background-color:#22c55e",
      b: "background-color:#84cc16",
      c: "background-color:#eab308",
      d: "background-color:#f97316",
      e: "background-color:#ef4444",
    };
    return colors[grade] || "background-color:#6b7280";
  }

  show() {
    document.getElementById("products-section").style.display = "";
  }

  hide() {
    document.getElementById("products-section").style.display = "none";
  }
}
