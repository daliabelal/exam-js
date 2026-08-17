export class MealDetails {
  constructor(app) {
    this.app = app;
  }

  async show(mealId) {
    const section = document.getElementById("meal-details");
    if (!section) return;
    const meal = await this.app.api.mealdb.getMealById(mealId);
    if (!meal) return;
    this._render(meal);
    section.style.display = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  hide() {
    const section = document.getElementById("meal-details");
    if (section) section.style.display = "none";
  }

  _render(meal) {
    const section = document.getElementById("meal-details");
    const ingredients = meal.ingredients || [];
    const embedUrl = this._getYouTubeEmbedUrl(meal.youtube);
    const nutrition = this.app.state.getNutritionEstimate(
      meal.category || "default"
    );
    const instructions = Array.isArray(meal.instructions)
      ? meal.instructions
      : (meal.instructions || "").split(/\r?\n/).filter((s) => s.trim());

    section.innerHTML = `
      <div class="px-8 py-8 bg-gray-50 min-h-screen">
        <div class="max-w-7xl mx-auto">
          <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back to Recipes</span>
          </button>

          <div class="bg-linear-to-br from-gray-50 to-white rounded-2xl border-2 border-gray-200 overflow-hidden">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
              <div>
                <div class="mb-6">
                  <div class="flex items-center gap-2 mb-3">
                    ${meal.category ? `<span class="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">${meal.category.toUpperCase()}</span>` : ""}
                    ${meal.area ? `<span class="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">${meal.area.toUpperCase()}</span>` : ""}
                  </div>
                  <h2 class="text-3xl font-bold text-gray-900 mb-2">${meal.name}</h2>
                </div>

                <div class="h-96 rounded-xl overflow-hidden mb-6">
                  <img class="w-full h-full object-cover" src="${meal.thumbnail}" alt="${meal.name}"/>
                </div>

                <div class="bg-gray-50 rounded-xl p-6 mb-6">
                  <h3 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i class="fa-solid fa-list-check text-emerald-600"></i>
                    Ingredients
                  </h3>
                  <div class="space-y-3">
                    ${ingredients.map((ing) => `
                      <div class="flex items-center gap-3">
                        <input type="checkbox" class="w-5 h-5 text-emerald-600 rounded"/>
                        <span class="text-gray-700">${ing.measure} ${ing.name}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>
              </div>

              <div>
                <div class="bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl p-6 mb-6 border-2 border-emerald-200">
                  <h3 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                    Nutrition Facts
                  </h3>
                  <div class="text-center mb-4 pb-4 border-b-2 border-emerald-200">
                    <p class="text-sm text-gray-600 mb-1">Calories per serving</p>
                    <p class="text-5xl font-bold text-gray-900">${nutrition.calories}</p>
                  </div>
                  <div class="grid grid-cols-2 gap-4 mb-4">
                    <div class="bg-white rounded-lg p-4 text-center">
                      <p class="text-xs text-gray-500 mb-1">Protein</p>
                      <p class="text-2xl font-bold text-emerald-600">${nutrition.protein}g</p>
                    </div>
                    <div class="bg-white rounded-lg p-4 text-center">
                      <p class="text-xs text-gray-500 mb-1">Carbs</p>
                      <p class="text-2xl font-bold text-blue-600">${nutrition.carbs}g</p>
                    </div>
                    <div class="bg-white rounded-lg p-4 text-center">
                      <p class="text-xs text-gray-500 mb-1">Fat</p>
                      <p class="text-2xl font-bold text-purple-600">${nutrition.fat}g</p>
                    </div>
                    <div class="bg-white rounded-lg p-4 text-center">
                      <p class="text-xs text-gray-500 mb-1">Fiber</p>
                      <p class="text-2xl font-bold text-orange-600">--</p>
                    </div>
                  </div>
                </div>

                <div class="bg-gray-50 rounded-xl p-6 mb-6">
                  <h3 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
                    Step-by-Step Instructions
                  </h3>
                  <div class="space-y-4">
                    ${instructions.map((step, i) => `
                      <div class="flex gap-4">
                        <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${i + 1}</div>
                        <div class="flex-1">
                          <p class="text-sm text-gray-600">${step}</p>
                        </div>
                      </div>
                    `).join("")}
                  </div>
                </div>

                ${embedUrl ? `
                  <div class="bg-gray-50 rounded-xl p-6 mb-6">
                    <h3 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <i class="fa-solid fa-video text-red-500"></i>
                      Video Tutorial
                    </h3>
                    <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-200">
                      <iframe src="${embedUrl}" class="absolute inset-0 w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                    </div>
                  </div>
                ` : ""}
              </div>
            </div>

            <div class="px-8 pb-8">
              <button id="log-meal-btn" class="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2" data-meal-id="${meal.id}">
                <i class="fa-solid fa-clipboard-list"></i>
                <span>Log This Meal</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("back-to-meals-btn").addEventListener("click", () => {
      this.app.router.navigate("meals");
    });

    document.getElementById("log-meal-btn").addEventListener("click", () => {
      this.app.state.addMealToLog(meal);
      if (typeof Swal !== "undefined") {
        Swal.fire({
          icon: "success",
          title: "Meal Logged!",
          text: `${meal.name} has been added to your food log.`,
          confirmButtonColor: "#10b981",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        alert(`${meal.name} has been added to your food log!`);
      }
    });
  }

  _getYouTubeEmbedUrl(url) {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^&?#]+)/
    );
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  }
}
