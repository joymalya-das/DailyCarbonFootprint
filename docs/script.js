const EMISSION_FACTORS = {
  car: 0.192,         // Car.java[cite: 4]
  bike: 0.103,        // Bike.java[cite: 13]
  bus: 0.089,         // Bus.java[cite: 3]
  electricity: 0.716, // Electricity.java[cite: 7]
  food: {
    vegetarian: 2.0,  // Food.java[cite: 9]
    mixed: 3.5,       // Food.java[cite: 9]
    "high meat": 5.0  // Food.java[cite: 9]
  },
  lifestyle: {
    low: 0.5,         // Lifestyle.java[cite: 11]
    medium: 1.0,      // Lifestyle.java[cite: 11]
    high: 2.0         // Lifestyle.java[cite: 11]
  }
};

function normalizeDiet(value) {
  const v = String(value || "vegetarian").toLowerCase().trim();
  if (v.includes("high") || v.includes("meat")) return "high meat";
  if (v.includes("mix")) return "mixed";
  return "vegetarian";
}

function normalizeWaste(value) {
  const v = String(value || "low").toLowerCase().trim();
  if (v.includes("high")) return "high";
  if (v.includes("med")) return "medium";
  return "low";
}

function buildSuggestions(breakdown) {
  const suggestions = [];
  if (breakdown.Car > 0) suggestions.push("Consider carpooling or public transport."); // CarbonReport.java[cite: 6]
  if (breakdown.Electricity > 2) suggestions.push("Switch off unused electrical appliances."); // CarbonReport.java[cite: 6]
  if (breakdown.Food > 3) suggestions.push("Consider including more plant-based meals."); // CarbonReport.java[cite: 6]
  if (breakdown["Lifestyle and Waste"] > 1) suggestions.push("Reduce waste and practice recycling."); // CarbonReport.java[cite: 6]
  if (breakdown.Bus > 0) suggestions.push("Prefer efficient public transportation."); // CarbonReport.java[cite: 6]
  return suggestions;
}

function buildAssessment(total) {
  if (total < 3) return "Low"; // WebServer.java
  if (total < 7) return "Moderate"; // WebServer.java
  return "High"; // WebServer.java[cite: 14]
}

function calculateLocally(inputs) {
  const car = Math.max(0, Number(inputs.car) || 0) * EMISSION_FACTORS.car;
  const bike = Math.max(0, Number(inputs.bike) || 0) * EMISSION_FACTORS.bike;
  const bus = Math.max(0, Number(inputs.bus) || 0) * EMISSION_FACTORS.bus;
  const electricity =
    Math.max(0, Number(inputs.electricity) || 0) * EMISSION_FACTORS.electricity;

  const dietKey = normalizeDiet(inputs.diet);
  const food = EMISSION_FACTORS.food[dietKey];

  const wasteKey = normalizeWaste(inputs.waste);
  const lifestyle = EMISSION_FACTORS.lifestyle[wasteKey];

  const breakdown = {
    Car: car,
    Motorcycle: bike,
    Bus: bus,
    Electricity: electricity,
    Food: food,
    "Lifestyle and Waste": lifestyle
  };

  const total = car + bike + bus + electricity + food + lifestyle;

  return {
    total,
    assessment: buildAssessment(total),
    breakdown,
    suggestions: buildSuggestions(breakdown)
  };
}

async function tryJavaBackend(baseUrl, inputs) {
  const endpoint = `${baseUrl.replace(/\/$/, "")}/calculate`;
  try {
    const params = new URLSearchParams({
      car: String(Math.max(0, Number(inputs.car) || 0)),
      bike: String(Math.max(0, Number(inputs.bike) || 0)),
      bus: String(Math.max(0, Number(inputs.bus) || 0)),
      electricity: String(Math.max(0, Number(inputs.electricity) || 0)),
      diet: normalizeDiet(inputs.diet),
      waste: normalizeWaste(inputs.waste)
    });

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: params.toString()
    });

    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return null;
    }

    const data = await res.json();
    if (typeof data.total !== "number") return null;

    const breakdown = {
      Car: Number(data.car) || 0,
      Motorcycle: Number(data.bike) || 0,
      Bus: Number(data.bus) || 0,
      Electricity: Number(data.electricity) || 0,
      Food: Number(data.food) || 0,
      "Lifestyle and Waste": Number(data.lifestyle) || 0
    };

    return {
      total: Number(data.total) || 0,
      assessment: data.assessment || buildAssessment(Number(data.total) || 0),
      breakdown,
      suggestions: buildSuggestions(breakdown)
    };
  } catch {
    return null;
  }
}

function renderReport(result) {
  const totalEl =
    document.querySelector("#totalEmissions, #total-emission, .total-emissions");
  if (totalEl) {
    totalEl.textContent = Number(result.total || 0).toFixed(2);
  }

  const assessmentEl =
    document.querySelector("#assessment, #environmental-assessment, .assessment");
  if (assessmentEl && result.assessment) {
    assessmentEl.textContent = result.assessment;
  }

  const breakdownEl =
    document.querySelector("#breakdown, #category-breakdown, .breakdown");
  if (breakdownEl && result.breakdown) {
    breakdownEl.innerHTML = Object.entries(result.breakdown)
      .map(
        ([label, kg]) =>
          `<div><strong>${label}:</strong> ${Number(kg).toFixed(2)} kg CO₂e</div>`
      )
      .join("");
  }

  const suggestionsEl =
    document.querySelector("#suggestions, .suggestions");
  if (suggestionsEl && Array.isArray(result.suggestions)) {
    suggestionsEl.innerHTML = result.suggestions
      .map((tip) => `<li>${tip}</li>`)
      .join("");
  }
}

function readFormInputs() {
  const numVal = (selectors) => {
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.value !== "") return parseFloat(el.value) || 0;
    }
    return 0;
  };

  const strVal = (selectors, fallback) => {
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.value) return el.value;
    }
    return fallback;
  };

  return {
    car: numVal(["#car", "#carDistance", 'input[name*="car" i]']),
    bike: numVal(["#bike", "#motorcycle", "#bikeDistance", 'input[name*="motor" i]', 'input[name*="bike" i]']),
    bus: numVal(["#bus", "#busDistance", 'input[name*="bus" i]']),
    electricity: numVal(["#electricity", "#electricityUnits", 'input[name*="electri" i]']),
    diet: strVal(["#diet", "#food", 'select[name*="diet" i]', 'select[name*="food" i]'], "vegetarian"),
    waste: strVal(["#waste", "#lifestyle", 'select[name*="waste" i]', 'select[name*="lifestyle" i]'], "low")
  };
}

document.addEventListener("DOMContentLoaded", () => {
  // Replace "" with your hosted Java backend URL in Step 2, e.g. "https://your-java-app.onrender.com"
  const BACKEND_URL = "";

  const form = document.querySelector("form");
  const calcBtn =
    document.querySelector("#calculateBtn, #calculate-btn, button[type='submit'], button");

  const handleCalculate = async (e) => {
    if (e) e.preventDefault();
    const inputs = readFormInputs();
    const backendData = await tryJavaBackend(BACKEND_URL, inputs);
    const report = backendData || calculateLocally(inputs);
    renderReport(report);
  };

  if (form) {
    form.addEventListener("submit", handleCalculate);
  } else if (calcBtn) {
    calcBtn.addEventListener("click", handleCalculate);
  }

  const printBtn = document.querySelector("#printBtn, #print-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }
});
