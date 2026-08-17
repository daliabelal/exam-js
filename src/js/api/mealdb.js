export class MealDBAPI {
  constructor() {
    this.baseURL = "https://nutriplan-api.vercel.app/api";
  }

  async _fetch(endpoint) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`${this.baseURL}${endpoint}`, { signal: controller.signal });
      clearTimeout(timeout);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      return {};
    }
  }

  async getCategories() {
    const data = await this._fetch("/meals/categories");
    return data.results || data.categories || [];
  }

  async getAreas() {
    const data = await this._fetch("/meals/areas");
    return data.results || data.areas || [];
  }

  async getRandomMeals(count = 25) {
    const data = await this._fetch(`/meals/random?count=${count}`);
    return data.results || data.meals || [];
  }

  async getMealsByCategory(category) {
    const data = await this._fetch(
      `/meals/filter?category=${encodeURIComponent(category)}`
    );
    return data.results || data.meals || [];
  }

  async getMealsByArea(area) {
    const data = await this._fetch(
      `/meals/filter?area=${encodeURIComponent(area)}`
    );
    return data.results || data.meals || [];
  }

  async searchMeals(query) {
    const data = await this._fetch(
      `/meals/search?q=${encodeURIComponent(query)}`
    );
    return data.results || data.meals || [];
  }

  async getMealById(id) {
    const data = await this._fetch(`/meals/${id}`);
    if (data.result) return data.result;
    if (data.meals && data.meals[0]) return data.meals[0];
    return null;
  }

  getIngredients(meal) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim()) {
        ingredients.push({
          ingredient: ingredient.trim(),
          measure: measure ? measure.trim() : "",
        });
      }
    }
    return ingredients;
  }

  getYouTubeEmbedUrl(url) {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([^&?#]+)/
    );
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  }
}
