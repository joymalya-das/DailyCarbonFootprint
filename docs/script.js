const EMISSION_FACTORS = {
    car: 0.192,
    bike: 0.103,
    bus: 0.089,
    electricity: 0.716,
    food: {
        vegetarian: 2.0,
        mixed: 3.5,
        "high meat": 5.0
    },
    lifestyle: {
        low: 0.5,
        medium: 1.0,
        high: 2.0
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

function calculateFallback(rawInputs) {
    const carKm = Math.max(0, parseFloat(rawInputs.car) || 0);
    const bikeKm = Math.max(0, parseFloat(rawInputs.bike) || 0);
    const busKm = Math.max(0, parseFloat(rawInputs.bus) || 0);
    const kwh = Math.max(0, parseFloat(rawInputs.electricity) || 0);

    const car = carKm * EMISSION_FACTORS.car;
    const bike = bikeKm * EMISSION_FACTORS.bike;
    const bus = busKm * EMISSION_FACTORS.bus;
    const electricity = kwh * EMISSION_FACTORS.electricity;
    const food = EMISSION_FACTORS.food[normalizeDiet(rawInputs.diet)];
    const lifestyle = EMISSION_FACTORS.lifestyle[normalizeWaste(rawInputs.waste)];

    const total = car + bike + bus + electricity + food + lifestyle;

    let assessment;
    if (total < 3) {
        assessment = "Low";
    } else if (total < 7) {
        assessment = "Moderate";
    } else {
        assessment = "High";
    }

    return {
        car,
        bike,
        bus,
        electricity,
        food,
        lifestyle,
        total,
        assessment
    };
}

async function getCalculationResult(rawInputs, params) {
    try {
        const response = await fetch("/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: params.toString()
        });

        const contentType = response.headers.get("content-type") || "";
        const isJson = contentType.toLowerCase().includes("application/json");

        if (!isJson) {
            // Static host (e.g., GitHub Pages) returned HTML instead of backend JSON
            return calculateFallback(rawInputs);
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Calculation failed.");
        }

        return result;
    } catch (err) {
        if (err instanceof TypeError) {
            // Network error (e.g., backend server not running)
            return calculateFallback(rawInputs);
        }
        throw err;
    }
}

const form = document.getElementById("carbonForm");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const button = document.getElementById("calculateBtn");
    const error = document.getElementById("errorMessage");

    error.textContent = "";

    const rawInputs = {
        car: document.getElementById("car").value,
        bike: document.getElementById("bike").value,
        bus: document.getElementById("bus").value,
        electricity: document.getElementById("electricity").value,
        diet: document.getElementById("diet").value,
        waste: document.getElementById("waste").value
    };

    const data = new URLSearchParams();
    data.append("car", rawInputs.car);
    data.append("bike", rawInputs.bike);
    data.append("bus", rawInputs.bus);
    data.append("electricity", rawInputs.electricity);
    data.append("diet", rawInputs.diet);
    data.append("waste", rawInputs.waste);

    button.disabled = true;
    button.textContent = "Calculating...";

    try {

        const result = await getCalculationResult(rawInputs, data);

        displayResults(result);

        const resultsEl = document.getElementById("results");
        resultsEl.classList.remove("hidden");
        resultsEl.scrollIntoView({ behavior: "smooth" });

    } catch (err) {

        error.textContent = err.message;

    } finally {

        button.disabled = false;
        button.textContent = "Calculate My Footprint →";
    }
});


function displayResults(result) {

    document.getElementById("totalEmission").textContent =
        result.total.toFixed(2);

    document.getElementById("assessment").textContent =
        result.assessment + " Daily Footprint";

    const categories = [
        { name: "Car", value: result.car },
        { name: "Motorcycle", value: result.bike },
        { name: "Bus", value: result.bus },
        { name: "Electricity", value: result.electricity },
        { name: "Food", value: result.food },
        { name: "Lifestyle & Waste", value: result.lifestyle }
    ];

    const breakdown = document.getElementById("breakdownList");

    breakdown.innerHTML = "";

    categories.forEach(category => {

        const percentage = result.total > 0
            ? (category.value / result.total) * 100
            : 0;

        const row = document.createElement("div");

        row.className = "breakdown-row";

        const info = document.createElement("div");
        info.className = "breakdown-info";

        const name = document.createElement("span");
        name.textContent = category.name;

        const value = document.createElement("strong");
        value.textContent = category.value.toFixed(2) + " kg";

        info.append(name, value);

        const progress = document.createElement("div");
        progress.className = "progress";

        const fill = document.createElement("div");
        fill.className = "progress-fill";

        fill.style.width = percentage + "%";

        progress.appendChild(fill);

        row.append(info, progress);

        breakdown.appendChild(row);
    });

    showSuggestions(result);
}


function showSuggestions(result) {

    const suggestions = [];

    if (result.car > 0) {
        suggestions.push(
            "Consider carpooling or using public transport."
        );
    }

    if (result.electricity > 2) {
        suggestions.push(
            "Switch off unused electrical appliances."
        );
    }

    if (result.food > 3) {
        suggestions.push(
            "Consider including more plant-based meals."
        );
    }

    if (result.lifestyle > 1) {
        suggestions.push(
            "Reduce waste and practice recycling."
        );
    }

    if (result.bus > 0) {
        suggestions.push(
            "Continue considering efficient public transport."
        );
    }

    if (suggestions.length === 0) {
        suggestions.push(
            "Keep following your environmentally conscious habits!"
        );
    }

    const list = document.getElementById("suggestionList");

    list.replaceChildren();

    suggestions.forEach(suggestion => {

        const li = document.createElement("li");
        li.textContent = suggestion;

        list.appendChild(li);
    });
}
