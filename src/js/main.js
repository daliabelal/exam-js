// *******************************هجيب حاجات من ملف تاني واستدعيه**************************************
import { Router } from "./utils/router.js";
import { MealDBAPI } from "./api/mealdb.js";
import { OpenFoodFactsAPI } from "./api/openfoodfacts.js";
import { AppState } from "./state/appState.js";
import { MealsPage } from "./ui/mealsPage.js";
import { MealDetails } from "./ui/mealDetails.js";
import { ProductScanner } from "./ui/productScanner.js";
import { FoodLog } from "./ui/foodLog.js";
// *********************************************************************
class NutriPlanApp {
  constructor() {
    this.state = new AppState();
    this.api = {
      mealdb: new MealDBAPI(),
      product: new OpenFoodFactsAPI(),
    };
    this.pages = {};
    this.router = null;
  }

  async init() {
    this.pages.meals = new MealsPage(this);
    this.pages.details = new MealDetails(this);
    this.pages.products = new ProductScanner(this);
    this.pages.foodlog = new FoodLog(this);
    this.router = new Router(this);

    this._initDarkMode();
    this._bindSidebarEvents();
    this._bindNavEvents();
    this.router.init();

    try {
      await Promise.all([
        this.pages.meals.init(),
        this.pages.products.init(),
        this.pages.foodlog.init(),
      ]);
    } catch (e) {
      console.error("Init error:", e);
    }

    const overlay = document.getElementById("app-loading-overlay");
    if (overlay) {
      overlay.style.opacity = "0";
      setTimeout(() => (overlay.style.display = "none"), 500);
    }
  }

  _initDarkMode() {
    const toggle = document.getElementById("dark-mode-toggle");
    const savedTheme = localStorage.getItem("nutriplan_theme") || "light";

    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
      if (toggle) toggle.classList.add("active");
    }

    if (toggle) {
      toggle.addEventListener("click", () => {
        const isDark = document.documentElement.classList.toggle("dark");
        toggle.classList.toggle("active", isDark);
        localStorage.setItem("nutriplan_theme", isDark ? "dark" : "light");
      });
    }
  }

  _bindSidebarEvents() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    const menuBtn = document.getElementById("header-menu-btn");
    const closeBtn = document.getElementById("sidebar-close-btn");

    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.add("open");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      });
    }

    if (overlay) {
      overlay.addEventListener("click", () => {
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebar.classList.contains("open")) {
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      }
    });
  }

  _bindNavEvents() {
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const text = link.querySelector("span").textContent.trim();
        if (text === "Meals & Recipes") this.router.navigate("meals");
        else if (text === "Product Scanner") this.router.navigate("products");
        else if (text === "Food Log") this.router.navigate("foodlog");

        const sidebar = document.getElementById("sidebar");
        const overlay = document.getElementById("sidebar-overlay");
        if (window.innerWidth <= 1024) {
          sidebar.classList.remove("open");
          overlay.classList.remove("active");
          document.body.style.overflow = "";
        }
      });
    });
  }
}

const app = new NutriPlanApp();
app.init();
