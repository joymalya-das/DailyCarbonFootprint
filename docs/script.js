
const form = document.getElementById("carbonForm");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const button = document.getElementById("calculateBtn");
    const error = document.getElementById("errorMessage");

    error.textContent = "";

    const data = new URLSearchParams();

    data.append("car", document.getElementById("car").value);
    data.append("bike", document.getElementById("bike").value);
    data.append("bus", document.getElementById("bus").value);

    data.append(
        "electricity",
        document.getElementById("electricity").value
    );

    data.append("diet", document.getElementById("diet").value);
    data.append("waste", document.getElementById("waste").value);

    button.disabled = true;
    button.textContent = "Calculating...";

    try {

        const response = await fetch("/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: data.toString()
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Calculation failed.");
        }

        displayResults(result);

        document.getElementById("results")
            .classList.remove("hidden");

        document.getElementById("results")
            .scrollIntoView({ behavior: "smooth" });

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
