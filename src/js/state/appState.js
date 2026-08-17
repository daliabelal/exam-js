const STORAGE_KEY = "nutriplan_foodlog";

const NUTRITION_ESTIMATES = {
  Beef: { calories: 500, protein: 35, carbs: 45, fat: 22 },
  Chicken: { calories: 350, protein: 30, carbs: 35, fat: 12 },
  Dessert: { calories: 450, protein: 6, carbs: 65, fat: 20 },
  Lamb: { calories: 480, protein: 32, carbs: 40, fat: 24 },
  Pasta: { calories: 450, protein: 15, carbs: 60, fat: 16 },
  Seafood: { calories: 300, protein: 28, carbs: 30, fat: 10 },
  Vegan: { calories: 280, protein: 12, carbs: 45, fat: 8 },
  Vegetarian: { calories: 320, protein: 14, carbs: 50, fat: 10 },
  Breakfast: { calories: 380, protein: 18, carbs: 42, fat: 14 },
  Miscellaneous: { calories: 400, protein: 20, carbs: 45, fat: 15 },
  Starter: { calories: 250, protein: 10, carbs: 30, fat: 10 },
  Side: { calories: 200, protein: 5, carbs: 35, fat: 6 },
  Goat: { calories: 400, protein: 30, carbs: 35, fat: 18 },
  default: { calories: 400, protein: 20, carbs: 45, fat: 15 },
};

const DAILY_GOALS = {
  calories: 2000,
  protein: 50,
  carbs: 250,
  fat: 65,
};

export class AppState {
  constructor() {
    this.currentTab = "meals";
    this.selectedMealId = null;
    this.foodLog = [];
    this.dailyGoals = { ...DAILY_GOALS };
    this._loadFromStorage();
  }

  _loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.foodLog = JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to load food log:", e);
      this.foodLog = [];
    }
  }

  _saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.foodLog));
    } catch (e) {
      console.error("Failed to save food log:", e);
    }
  }

  getNutritionEstimate(category) {
    return NUTRITION_ESTIMATES[category] || NUTRITION_ESTIMATES.default;
  }

  addMealToLog(meal) {
    const category = meal.category || "default";
    const nutrition = this.getNutritionEstimate(category);
    const item = {
      type: "meal",
      id: meal.id,
      name: meal.name,
      image: meal.thumbnail,
      category: category,
      area: meal.area || "",
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      date: this._getTodayDate(),
      timestamp: Date.now(),
    };
    this.foodLog.push(item);
    this._saveToStorage();
    return item;
  }

  addProductToLog(product) {
    const item = {
      type: "product",
      id: product.barcode,
      barcode: product.barcode,
      name: product.name,
      brand: product.brand,
      image: product.image,
      calories: Math.round(product.calories),
      protein: Math.round(product.protein),
      carbs: Math.round(product.carbs),
      fat: Math.round(product.fat),
      date: this._getTodayDate(),
      timestamp: Date.now(),
    };
    this.foodLog.push(item);
    this._saveToStorage();
    return item;
  }

  removeItem(timestamp) {
    this.foodLog = this.foodLog.filter((item) => item.timestamp !== timestamp);
    this._saveToStorage();
  }

  clearFoodLog() {
    this.foodLog = [];
    this._saveToStorage();
  }

  getTodayItems() {
    const today = this._getTodayDate();
    return this.foodLog.filter((item) => item.date === today);
  }

  getTodayTotals() {
    const items = this.getTodayItems();
    return items.reduce(
      (totals, item) => ({
        calories: totals.calories + item.calories,
        protein: totals.protein + item.protein,
        carbs: totals.carbs + item.carbs,
        fat: totals.fat + item.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }

  getWeeklyData() {
    const data = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = this._formatDate(date);
      const dayItems = this.foodLog.filter((item) => item.date === dateStr);
      const totals = dayItems.reduce(
        (acc, item) => ({
          calories: acc.calories + item.calories,
          protein: acc.protein + item.protein,
          carbs: acc.carbs + item.carbs,
          fat: acc.fat + item.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );
      data.push({
        date: dateStr,
        dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
        ...totals,
      });
    }
    return data;
  }

  _getTodayDate() {
    return this._formatDate(new Date());
  }

  _formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
}
