// **************************export يعني انا سامح للملفات التانيه اللي هي تستعملهم*********************
export function generateMealCard(meal) {
  const category = meal.category || "";
  const area = meal.area || "";
  const instructions = Array.isArray(meal.instructions)
    ? meal.instructions.join(" ").substring(0, 120).trim()
    : (meal.instructions || "").substring(0, 120).trim();
  return `
    <div class="recipe-card" data-meal-id="${meal.id}" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);border:1px solid #f3f4f6;cursor:pointer;">
      <div style="position:relative;overflow:hidden;aspect-ratio:4/3;">
        <img style="width:100%;height:100%;object-fit:cover;" src="${meal.thumbnail}" alt="${meal.name}" loading="lazy"/>
        <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,0.6),rgba(0,0,0,0.1),transparent);"></div>
        <div style="position:absolute;bottom:12px;left:12px;right:12px;display:flex;align-items:flex-end;justify-content:space-between;">
          <div style="display:flex;gap:8px;">
            ${category ? `<span style="padding:4px 12px;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);font-size:11px;font-weight:700;border-radius:9999px;color:#fff;box-shadow:0 2px 4px rgba(0,0,0,0.2);"><i class="fa-solid fa-utensils" style="margin-right:4px;font-size:9px;"></i>${category}</span>` : ""}
            ${area ? `<span style="padding:4px 12px;background:#10b981;font-size:11px;font-weight:700;border-radius:9999px;color:#fff;box-shadow:0 2px 4px rgba(0,0,0,0.2);"><i class="fa-solid fa-globe" style="margin-right:4px;font-size:9px;"></i>${area}</span>` : ""}
          </div>
        </div>
      </div>
      <div style="padding:12px;">
        <h3 style="font-size:14px;font-weight:700;color:#111827;margin:0 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${meal.name}</h3>
        ${instructions ? `<p style="font-size:12px;color:#6b7280;margin:0 0 8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${instructions}...</p>` : ""}
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;">
          ${category ? `<span style="font-weight:600;color:#374151;"><i class="fa-solid fa-utensils" style="color:#10b981;margin-right:4px;"></i>${category}</span>` : ""}
          ${area ? `<span style="font-weight:600;color:#6b7280;"><i class="fa-solid fa-globe" style="color:#3b82f6;margin-right:4px;"></i>${area}</span>` : ""}
        </div>
      </div>
    </div>
  `;
}

export function generateCategoryCard(category) {
  const categoryStyles = {
    Beef: { icon: "fa-cow", bg: "linear-gradient(135deg, #fca5a5, #ef4444)", border: "#fca5a5" },
    Chicken: { icon: "fa-drumstick-bite", bg: "linear-gradient(135deg, #fdba74, #f97316)", border: "#fdba74" },
    Dessert: { icon: "fa-ice-cream", bg: "linear-gradient(135deg, #f9a8d4, #ec4899)", border: "#f9a8d4" },
    Lamb: { icon: "fa-bone", bg: "linear-gradient(135deg, #d8b4fe, #a855f7)", border: "#d8b4fe" },
    Miscellaneous: { icon: "fa-utensils", bg: "linear-gradient(135deg, #a5b4fc, #6366f1)", border: "#a5b4fc" },
    Pasta: { icon: "fa-bowl-food", bg: "linear-gradient(135deg, #fde68a, #f59e0b)", border: "#fde68a" },
    Seafood: { icon: "fa-shrimp", bg: "linear-gradient(135deg, #67e8f9, #06b6d4)", border: "#67e8f9" },
    Side: { icon: "fa-leaf", bg: "linear-gradient(135deg, #86efac, #22c55e)", border: "#86efac" },
    Starter: { icon: "fa-cookie-bite", bg: "linear-gradient(135deg, #fcd34d, #eab308)", border: "#fcd34d" },
    Vegan: { icon: "fa-seedling", bg: "linear-gradient(135deg, #4ade80, #16a34a)", border: "#4ade80" },
    Vegetarian: { icon: "fa-carrot", bg: "linear-gradient(135deg, #fb923c, #ea580c)", border: "#fb923c" },
    Breakfast: { icon: "fa-egg", bg: "linear-gradient(135deg, #fbbf24, #d97706)", border: "#fbbf24" },
    Goat: { icon: "fa-hat-cowboy", bg: "linear-gradient(135deg, #c4b5fd, #7c3aed)", border: "#c4b5fd" },
    Pork: { icon: "fa-piggy-bank", bg: "linear-gradient(135deg, #fda4af, #e11d48)", border: "#fda4af" },
  };

  const style = categoryStyles[category.name] || { icon: "fa-utensils", bg: "linear-gradient(135deg, #6ee7b7, #10b981)", border: "#6ee7b7" };

  return `
    <div class="category-card rounded-xl p-3 border-2 hover:shadow-lg cursor-pointer transition-all group" style="--cat-border:${style.border}" data-category="${category.name}">
      <div class="flex items-center gap-2.5">
        <div class="text-white w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-md" style="background:${style.bg}">
          <i class="fa-solid ${style.icon} text-base"></i>
        </div>
        <div>
          <h3 class="text-sm font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">${category.name}</h3>
        </div>
      </div>
    </div>
  `;
}

export function generateAreaButton(area) {
  return `
    <button class="area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all" data-area="${area.name}">
      ${area.name}
    </button>
  `;
}

export function generateProductCard(product) {
  const nutriScoreColor = {
    a: "#22c55e",
    b: "#84cc16",
    c: "#eab308",
    d: "#f97316",
    e: "#ef4444",
  };
  const scoreColor = nutriScoreColor[product.nutriscore] || "#6b7280";

  return `
    <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${product.barcode}">
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        ${product.image ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${product.image}" alt="${product.name}" loading="lazy"/>` : '<i class="fa-solid fa-box text-gray-300 text-4xl"></i>'}
        ${product.nutriscore ? `<div class="absolute top-2 left-2 text-white text-xs font-bold px-2 py-1 uppercase" style="background-color:${scoreColor}">Nutri-Score ${product.nutriscore.toUpperCase()}</div>` : ""}
      </div>
      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${product.brand}</p>
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${product.name}</h3>
        <div class="grid grid-cols-4 gap-1 text-center">
          <div class="bg-emerald-50 rounded p-1.5">
            <p class="text-xs font-bold text-emerald-700">${Math.round(product.protein)}g</p>
            <p class="text-[10px] text-gray-500">Protein</p>
          </div>
          <div class="bg-blue-50 rounded p-1.5">
            <p class="text-xs font-bold text-blue-700">${Math.round(product.carbs)}g</p>
            <p class="text-[10px] text-gray-500">Carbs</p>
          </div>
          <div class="bg-purple-50 rounded p-1.5">
            <p class="text-xs font-bold text-purple-700">${Math.round(product.fat)}g</p>
            <p class="text-[10px] text-gray-500">Fat</p>
          </div>
          <div class="bg-orange-50 rounded p-1.5">
            <p class="text-xs font-bold text-orange-700">${Math.round(product.calories)}</p>
            <p class="text-[10px] text-gray-500">Cal</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function generateLoggedItem(item) {
  return `
    <div class="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors" data-timestamp="${item.timestamp}">
      <img src="${item.image}" alt="${item.name}" class="w-12 h-12 rounded-lg object-cover"/>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <span class="px-1.5 py-0.5 text-[10px] font-bold rounded ${item.type === "meal" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}">${item.type === "meal" ? "MEAL" : "PRODUCT"}</span>
          <h4 class="text-sm font-semibold text-gray-900 truncate">${item.name}</h4>
        </div>
        <p class="text-xs text-gray-500">${item.calories} cal | P: ${item.protein}g | C: ${item.carbs}g | F: ${item.fat}g</p>
      </div>
      <button class="remove-item-btn text-red-400 hover:text-red-600 p-2" data-timestamp="${item.timestamp}">
        <i class="fa-solid fa-trash text-sm"></i>
      </button>
    </div>
  `;
}

export function generateNutritionProgress(totals, goals) {
  const pct = (val, goal) => Math.min(Math.round((val / goal) * 100), 100);
  return `
    <div id="nutrition-progress" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="bg-emerald-50 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-semibold text-gray-700">Calories</span>
          <span class="text-sm text-gray-500">${totals.calories} / ${goals.calories} kcal</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div class="bg-emerald-500 h-2.5 rounded-full transition-all" style="width: ${pct(totals.calories, goals.calories)}%"></div>
        </div>
      </div>
      <div class="bg-blue-50 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-semibold text-gray-700">Protein</span>
          <span class="text-sm text-gray-500">${totals.protein} / ${goals.protein} g</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div class="bg-blue-500 h-2.5 rounded-full transition-all" style="width: ${pct(totals.protein, goals.protein)}%"></div>
        </div>
      </div>
      <div class="bg-amber-50 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-semibold text-gray-700">Carbs</span>
          <span class="text-sm text-gray-500">${totals.carbs} / ${goals.carbs} g</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div class="bg-amber-500 h-2.5 rounded-full transition-all" style="width: ${pct(totals.carbs, goals.carbs)}%"></div>
        </div>
      </div>
      <div class="bg-purple-50 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-semibold text-gray-700">Fat</span>
          <span class="text-sm text-gray-500">${totals.fat} / ${goals.fat} g</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div class="bg-purple-500 h-2.5 rounded-full transition-all" style="width: ${pct(totals.fat, goals.fat)}%"></div>
        </div>
      </div>
    </div>
  `;
}

export function generateEmptyState(message) {
  return `
    <div class="flex flex-col items-center justify-center py-12 text-center">
      <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-utensils text-gray-400 text-2xl"></i>
      </div>
      <p class="text-gray-500 text-lg font-medium">${message}</p>
      <p class="text-gray-400 text-sm mt-2">Add meals from the Meals page or scan products</p>
    </div>
  `;
}

export function generateLoadingSpinner() {
  return `
    <div class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>
  `;
}
