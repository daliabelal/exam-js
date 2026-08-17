export class Router {
  constructor(app) {
    this.app = app;
    this.headers = {
      meals: { title: "Meals & Recipes", subtitle: "Discover delicious and nutritious recipes tailored for you" },
      products: { title: "Product Scanner", subtitle: "Search for packaged food products to view nutrition information" },
      foodlog: { title: "Food Log", subtitle: "Track and monitor your daily nutrition intake" },
      details: { title: "Meal Details", subtitle: "View complete recipe and nutrition information" },
    };
  }

  init() {
    window.addEventListener("hashchange", () => this.handleRoute());
    this.handleRoute();
  }

  navigate(path) {
    window.location.hash = path;
  }

  handleRoute() {
    const hash = window.location.hash.slice(1) || "meals";
    const parts = hash.split("/");
    const route = parts[0];
    const param = parts[1];

    this._updateNavActive(route);
    this._hideAllSections();
    this._updateHeader(route);

    switch (route) {
      case "meals":
        this.app.pages.meals.show();
        this.app.state.currentTab = "meals";
        break;
      case "meal":
        this.app.pages.details.show(param);
        this.app.state.currentTab = "details";
        this.app.state.selectedMealId = param;
        break;
      case "products":
        this.app.pages.products.show();
        this.app.state.currentTab = "products";
        break;
      case "foodlog":
        this.app.pages.foodlog.show();
        this.app.state.currentTab = "foodlog";
        break;
      default:
        this.app.pages.meals.show();
        this.app.state.currentTab = "meals";
    }

    this._closeSidebar();
  }

  _updateHeader(route) {
    const h1 = document.querySelector("#header h1");
    const p = document.querySelector("#header p.text-sm");
    const headerKey = route === "meal" ? "details" : route;
    const header = this.headers[headerKey] || this.headers.meals;
    if (h1) h1.textContent = header.title;
    if (p) p.textContent = header.subtitle;
  }

  _hideAllSections() {
    const ids = [
      "search-filters-section",
      "meal-categories-section",
      "all-recipes-section",
      "meal-details",
      "products-section",
      "foodlog-section",
    ];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
  }

  _closeSidebar() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  _updateNavActive(route) {
    const links = document.querySelectorAll(".nav-link");
    links.forEach((link) => {
      const text = link.querySelector("span").textContent.trim();
      let isActive = false;
      if ((route === "meals" || route === "meal") && text === "Meals & Recipes") isActive = true;
      if (route === "products" && text === "Product Scanner") isActive = true;
      if (route === "foodlog" && text === "Food Log") isActive = true;

      if (isActive) {
        link.className = "nav-link flex items-center gap-3 px-3 py-2.5 bg-emerald-50 text-emerald-700 rounded-lg transition-all";
      } else {
        link.className = "nav-link flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-all";
      }
    });
  }
}
