const EMISSION_FACTORS = {
  car: 0.192,         // Car.java: distance * 0.192[cite: 4]
  bike: 0.05,         // Adjust if your Bike.java uses a different factor
  bus: 0.089,         // Bus.java: distance * 0.089[cite: 3]
  electricity: 0.716, // Electricity.java: unitsConsumed * 0.716[cite: 7]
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

  const total = Object.values(breakdown).reduce((sum, val) => sum + val, 0);

  const suggestions = [];
  if (car > 0) suggestions.push("Consider carpooling or public transport."); //[cite: 6]
  if (electricity > 2) suggestions.push("Switch off unused electrical appliances."); //[cite: 6]
  if (food > 3) suggestions.push("Consider including more plant-based meals."); //[cite: 6]
  if (lifestyle > 1) suggestions.push("Reduce waste and practice recycling."); //[cite: 6]
  if (bus > 0) suggestions.push("Prefer efficient public transportation."); //[cite: 6]

  return { total, breakdown, suggestions };
}

async function tryBackendCalculation(endpoint, payload) {
  if (!endpoint) return null;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return null;
    }
    return await res.json();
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
  const form = document.querySelector("form");
  const calcBtn =
    document.querySelector("#calculateBtn, #calculate-btn, button[type='submit'], button");

  const handleCalculate = async (e) => {
    if (e) e.preventDefault();
    const inputs = readFormInputs();
    // Optional: set backend URL here later once hosted, e.g. "https://your-java-app.onrender.com/calculate"
    const backendData = await tryBackendCalculation("", inputs);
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
