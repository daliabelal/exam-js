export class OpenFoodFactsAPI {
  constructor() {
    this.baseURL = "https://nutriplan-api.vercel.app/api";
  }

  async _fetch(endpoint) {
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      return {};
    }
  }

  async searchByName(query) {
    const data = await this._fetch(
      `/products/search?q=${encodeURIComponent(query)}`
    );
    return (data.results || []).map((p) => this._parseProduct(p));
  }

  async getByBarcode(barcode) {
    const data = await this._fetch(`/products/barcode/${barcode}`);
    if (data.result) return this._parseProduct(data.result);
    if (data.product) return this._parseProduct(data.product);
    return null;
  }

  _parseProduct(product) {
    const nutrients = product.nutrients || {};
    return {
      barcode: product.barcode || product.code || "",
      name: product.name || product.product_name || "Unknown Product",
      brand: product.brand || product.brands || "Unknown Brand",
      image: product.image || product.image_front_url || "",
      nutriscore: product.nutritionGrade || product.nutriscore_grade || "",
      servingSize: product.servingSize || product.serving_size || "100g",
      calories: nutrients.calories || nutrients["energy-kcal_100g"] || 0,
      protein: nutrients.protein || nutrients.proteins_100g || 0,
      carbs: nutrients.carbs || nutrients.carbohydrates_100g || 0,
      fat: nutrients.fat || nutrients.fat_100g || 0,
      sugar: nutrients.sugar || nutrients.sugars_100g || 0,
      fiber: nutrients.fiber || nutrients.fiber_100g || 0,
    };
  }
}
