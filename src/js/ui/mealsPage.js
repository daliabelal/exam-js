import {
  generateMealCard,
  generateCategoryCard,
  generateLoadingSpinner,
} from "./components.js";

export class MealsPage {
  constructor(app) {
    this.app = app;
    this.allMeals = [];
    this.categories = [];
    this.areas = [];
    this.searchTimeout = null;
    this.viewMode = "grid";
  }

  async init() {
    this._bindEvents();
    await Promise.all([
      this._loadCategories(),
      this._loadAreas(),
      this._loadRandomMeals(),
    ]);
  }

  _bindEvents() {
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(
          () => this._handleSearch(e.target.value),
          400
        );
      });
    }

    document.getElementById("view-toggle")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.id === "list-view-btn") {
        this.viewMode = "list";
      } else if (btn.id === "grid-view-btn") {
        this.viewMode = "grid";
      } else {
        return;
      }
      this._updateViewToggle();
      this._renderMeals(this.allMeals);
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest("#view-toggle")) return;

      const categoryCard = e.target.closest(".category-card");
      if (categoryCard) {
        this._handleCategoryClick(categoryCard.dataset.category);
        return;
      }

      const areaBtn = e.target.closest(".area-btn");
      if (areaBtn) {
        this._handleAreaClick(areaBtn.dataset.area);
        return;
      }

      const allBtn = e.target.closest("#all-recipes-btn");
      if (allBtn) {
        this._handleAllClick();
        return;
      }

      const mealCard = e.target.closest(".recipe-card");
      if (mealCard) {
        this._handleMealClick(mealCard.dataset.mealId);
      }
    });
  }

  async _loadCategories() {
    const grid = document.getElementById("categories-grid");
    if (grid) grid.innerHTML = generateLoadingSpinner();
    this.categories = await this.app.api.mealdb.getCategories();
    if (grid) {
      grid.innerHTML = this.categories
        .filter((c) => c.name !== "Pork")
        .slice(0, 12)
        .map((c) => generateCategoryCard(c))
        .join("");
    }
  }

  async _loadAreas() {
    this.areas = await this.app.api.mealdb.getAreas();
    this._renderAreaButtons();
  }

  _renderAreaButtons() {
    const container = document.querySelector(
      "#search-filters-section .flex.items-center.gap-3"
    );
    if (!container) return;

    const topAreas = this.areas.filter((a) =>
      [
        "Egyptian",
        "Italian",
        "Japanese",
        "Chinese",
        "Indian",
        "Mexican",
        "British",
        "French",
        "Spanish",
        "Thai",
      ].includes(a.name)
    );

    const flagCodeMap = {
      Egyptian: "eg",
      Italian: "it",
      Japanese: "jp",
      Chinese: "cn",
      Indian: "in",
      Mexican: "mx",
      British: "gb",
      French: "fr",
      Spanish: "es",
      Thai: "th",
    };

    container.innerHTML = `
      <button id="all-recipes-btn" class="px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all shadow-sm">
        <i class="fa-solid fa-border-all mr-1.5"></i>All Recipes
      </button>
      ${topAreas.map((a) => {
        const code = flagCodeMap[a.name] || "un";
        return `<button class="area-btn px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-all shadow-sm flex items-center gap-2" data-area="${a.name}">
          <img src="https://flagcdn.com/w20/${code}.png" alt="${a.name}" class="w-5 h-auto rounded-sm object-cover shadow-sm"/>
          ${a.name}
        </button>`;
      }).join("")}
    `;
  }

  async _loadRandomMeals() {
    const grid = document.getElementById("recipes-grid");
    if (grid) grid.innerHTML = generateLoadingSpinner();
    try {
      this.allMeals = await this.app.api.mealdb.getRandomMeals(25);
    } catch (e) {
      console.error("Failed to load meals:", e);
      this.allMeals = [];
    }
    this._renderMeals(this.allMeals);
  }

  _updateViewToggle() {
    const grid = document.getElementById("recipes-grid");
    if (!grid) return;

    if (this.viewMode === "grid") {
      grid.removeAttribute("style");
      grid.className = "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5";
      document.getElementById("grid-view-btn")?.classList.add("bg-white", "rounded-md", "shadow-sm");
      document.getElementById("grid-view-btn")?.classList.remove("text-gray-500");
      document.getElementById("grid-view-btn")?.querySelector("i")?.classList.replace("text-gray-500", "text-gray-700");
      document.getElementById("list-view-btn")?.classList.remove("bg-white", "rounded-md", "shadow-sm");
      document.getElementById("list-view-btn")?.classList.add("text-gray-500");
      document.getElementById("list-view-btn")?.querySelector("i")?.classList.replace("text-gray-700", "text-gray-500");
    } else {
      grid.removeAttribute("class");
      grid.style.display = "flex";
      grid.style.flexDirection = "column";
      grid.style.gap = "12px";
      document.getElementById("list-view-btn")?.classList.add("bg-white", "rounded-md", "shadow-sm");
      document.getElementById("list-view-btn")?.classList.remove("text-gray-500");
      document.getElementById("list-view-btn")?.querySelector("i")?.classList.replace("text-gray-500", "text-gray-700");
      document.getElementById("grid-view-btn")?.classList.remove("bg-white", "rounded-md", "shadow-sm");
      document.getElementById("grid-view-btn")?.classList.add("text-gray-500");
      document.getElementById("grid-view-btn")?.querySelector("i")?.classList.replace("text-gray-700", "text-gray-500");
    }
  }

  _renderMeals(meals) {
    const grid = document.getElementById("recipes-grid");
    const countEl = document.getElementById("recipes-count");

    if (grid) {
      if (meals.length === 0) {
        grid.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 0;text-align:center;">
            <div style="width:64px;height:64px;background:#f3f4f6;border-radius:50%;display:flex;align-items:center;justify-content:center;margin-bottom:16px;">
              <i class="fa-solid fa-search" style="color:#9ca3af;font-size:24px;"></i>
            </div>
            <p style="color:#6b7280;font-size:18px;font-weight:500;">No recipes found</p>
            <p style="color:#9ca3af;font-size:14px;margin-top:8px;">Try searching for something else</p>
          </div>
        `;
      } else if (this.viewMode === "list") {
        grid.innerHTML = meals.map((m) => this._generateMealListItem(m)).join("");
      } else {
        grid.innerHTML = meals.map((m) => generateMealCard(m)).join("");
      }
    }

    if (countEl) {
      countEl.textContent = `Showing ${meals.length} recipes`;
    }
  }

  _generateMealListItem(meal) {
    const category = meal.category || "";
    const area = meal.area || "";
    const instructions = Array.isArray(meal.instructions)
      ? meal.instructions.join(" ").substring(0, 100).trim()
      : (meal.instructions || "").substring(0, 100).trim();
    return `
      <div class="recipe-card" data-meal-id="${meal.id}" style="display:flex;align-items:center;gap:16px;padding:12px;background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,0.1);border:1px solid #f3f4f6;cursor:pointer;">
        <div style="position:relative;width:110px;height:110px;min-width:110px;border-radius:12px;overflow:hidden;">
          <img style="width:100%;height:100%;object-fit:cover;" src="${meal.thumbnail}" alt="${meal.name}" loading="lazy"/>
        </div>
        <div style="flex:1;min-width:0;overflow:hidden;">
          <h3 style="font-size:14px;font-weight:700;color:#111827;margin:0 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${meal.name}</h3>
          ${instructions ? `<p style="font-size:12px;color:#6b7280;margin:0 0 8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${instructions}...</p>` : ""}
          <div style="display:flex;align-items:center;gap:6px;">
            ${category ? `<span style="padding:2px 8px;background:#ecfdf5;color:#047857;font-size:11px;font-weight:700;border-radius:9999px;display:flex;align-items:center;gap:4px;"><i class="fa-solid fa-utensils" style="font-size:8px;"></i>${category}</span>` : ""}
            ${area ? `<span style="padding:2px 8px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:700;border-radius:9999px;display:flex;align-items:center;gap:4px;"><i class="fa-solid fa-globe" style="font-size:8px;"></i>${area}</span>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  async _handleCategoryClick(category) {
    this._setActiveFilter(category);
    const grid = document.getElementById("recipes-grid");
    if (grid) grid.innerHTML = generateLoadingSpinner();

    const meals = await this.app.api.mealdb.getMealsByCategory(category);
    this.allMeals = meals;
    this._renderMeals(meals);
  }

  async _handleAreaClick(area) {
    this._setActiveFilter(area);
    const grid = document.getElementById("recipes-grid");
    if (grid) grid.innerHTML = generateLoadingSpinner();

    const meals = await this.app.api.mealdb.getMealsByArea(area);
    this.allMeals = meals;
    this._renderMeals(meals);
  }

  _handleAllClick() {
    this._setActiveFilter("All Recipes");
    this._loadRandomMeals();
  }

  async _handleSearch(query) {
    if (!query.trim()) {
      this._renderMeals(this.allMeals);
      return;
    }
    const grid = document.getElementById("recipes-grid");
    if (grid) grid.innerHTML = generateLoadingSpinner();
    const meals = await this.app.api.mealdb.searchMeals(query);
    this._renderMeals(meals);
  }

  _handleMealClick(mealId) {
    this.app.state.selectedMealId = mealId;
    this.app.router.navigate(`meal/${mealId}`);
  }

  _setActiveFilter(label) {
    const buttons = document.querySelectorAll(
      "#search-filters-section button"
    );
    buttons.forEach((btn) => {
      const isAreaBtn = btn.classList.contains("area-btn");
      const isAllBtn = btn.id === "all-recipes-btn";
      if (!isAreaBtn && !isAllBtn) return;

      const btnLabel = isAllBtn ? "All Recipes" : (btn.dataset.area || "");
      const isActive = btnLabel === label;

      if (isAllBtn) {
        btn.className = isActive
          ? "px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all shadow-sm"
          : "px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all shadow-sm";
      } else if (isAreaBtn) {
        btn.className = isActive
          ? "area-btn px-4 py-2 bg-emerald-600 text-white border border-emerald-600 rounded-full font-medium text-sm whitespace-nowrap transition-all shadow-sm flex items-center gap-2"
          : "area-btn px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-all shadow-sm flex items-center gap-2";
      }
    });
  }

  show() {
    document.getElementById("search-filters-section").style.display = "";
    document.getElementById("meal-categories-section").style.display = "";
    document.getElementById("all-recipes-section").style.display = "";
  }

  hide() {
    document.getElementById("search-filters-section").style.display = "none";
    document.getElementById("meal-categories-section").style.display = "none";
    document.getElementById("all-recipes-section").style.display = "none";
  }
}
