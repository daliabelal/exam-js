import {
  generateLoggedItem,
  generateNutritionProgress,
  generateEmptyState,
} from "./components.js";

export class FoodLog {
  constructor(app) {
    this.app = app;
  }

  async init() {
    this._bindEvents();
    this._updateDate();
  }

  _bindEvents() {
    document
      .getElementById("clear-foodlog")
      ?.addEventListener("click", () => {
        if (typeof Swal !== "undefined") {
          Swal.fire({
            title: "Clear Food Log?",
            text: "This will remove all logged items.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, clear it!",
          }).then((result) => {
            if (result.isConfirmed) {
              this.app.state.clearFoodLog();
              this.render();
            }
          });
        } else {
          if (confirm("Clear all logged items?")) {
            this.app.state.clearFoodLog();
            this.render();
          }
        }
      });

    document.addEventListener("click", (e) => {
      const removeBtn = e.target.closest(".remove-item-btn");
      if (removeBtn) {
        const timestamp = Number(removeBtn.dataset.timestamp);
        this.app.state.removeItem(timestamp);
        this.render();
      }
    });

    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (document.getElementById("foodlog-section")?.style.display !== "none") {
          this._renderChart();
        }
      }, 250);
    });
  }

  _updateDate() {
    const dateEl = document.getElementById("foodlog-date");
    if (dateEl) {
      const now = new Date();
      dateEl.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });
    }
  }

  render() {
    this._renderTotals();
    this._renderItems();
    this._renderChart();
  }

  show() {
    this._updateDate();
    this._renderTotals();
    this._renderItems();
    this._renderChart();
    document.getElementById("foodlog-section").style.display = "";
  }

  hide() {
    document.getElementById("foodlog-section").style.display = "none";
  }

  _renderItems() {
    const container = document.getElementById("logged-items-list");
    const clearBtn = document.getElementById("clear-foodlog");
    const items = this.app.state.getTodayItems();

    if (!container) return;

    if (items.length === 0) {
      container.innerHTML = generateEmptyState("No meals logged today");
      if (clearBtn) clearBtn.style.display = "none";
    } else {
      container.innerHTML = items
        .map((item) => generateLoggedItem(item))
        .join("");
      if (clearBtn) clearBtn.style.display = "";
    }

    const headerEl = document.querySelector("#foodlog-today-section h4");
    if (headerEl) {
      headerEl.textContent = `Logged Items (${items.length})`;
    }
  }

  _renderTotals() {
    const totals = this.app.state.getTodayTotals();
    const goals = this.app.state.dailyGoals;
    const container = document.getElementById("nutrition-progress");

    if (container) {
      container.outerHTML = generateNutritionProgress(totals, goals);
    }
  }

  _renderChart() {
    const chartEl = document.getElementById("weekly-chart");
    if (!chartEl || typeof Plotly === "undefined") return;

    const weeklyData = this.app.state.getWeeklyData();
    const isDark = document.documentElement.classList.contains("dark");
    const textColor = isDark ? "#9ca3af" : "#6b7280";
    const gridColor = isDark ? "#374151" : "#f3f4f6";
    const isMobile = window.innerWidth < 640;

    const traces = [
      {
        x: weeklyData.map((d) => d.dayName),
        y: weeklyData.map((d) => d.calories),
        name: "Calories",
        type: "bar",
        marker: { color: "#10b981" },
      },
      {
        x: weeklyData.map((d) => d.dayName),
        y: weeklyData.map((d) => d.protein),
        name: "Protein (g)",
        type: "bar",
        marker: { color: "#3b82f6" },
      },
      {
        x: weeklyData.map((d) => d.dayName),
        y: weeklyData.map((d) => d.carbs),
        name: "Carbs (g)",
        type: "bar",
        marker: { color: "#f59e0b" },
      },
      {
        x: weeklyData.map((d) => d.dayName),
        y: weeklyData.map((d) => d.fat),
        name: "Fat (g)",
        type: "bar",
        marker: { color: "#8b5cf6" },
      },
    ];

    const layout = {
      barmode: "group",
      height: isMobile ? 260 : 320,
      margin: { t: 10, r: 10, b: isMobile ? 60 : 40, l: isMobile ? 40 : 50 },
      legend: {
        orientation: "h",
        y: isMobile ? -0.35 : -0.2,
        font: { color: textColor, size: isMobile ? 10 : 12 },
      },
      paper_bgcolor: "transparent",
      plot_bgcolor: "transparent",
      font: { color: textColor, size: isMobile ? 10 : 12 },
      xaxis: {
        gridcolor: gridColor,
        tickfont: { color: textColor, size: isMobile ? 9 : 11 },
      },
      yaxis: {
        gridcolor: gridColor,
        tickfont: { color: textColor, size: isMobile ? 9 : 11 },
      },
    };

    Plotly.newPlot(chartEl, traces, layout, {
      responsive: true,
      displayModeBar: false,
    });
  }
}
