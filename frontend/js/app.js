/* =========================================
   ORBITGUARD APP
========================================= */

let appData = {
    objects: [],
    alerts: []
};

let currentFilter = "all";


/* =========================================
   LOAD DATA
========================================= */

async function loadData() {

    try {

        const response = await fetch("data/mock-data.json");

        appData = await response.json();

        console.log("OrbitGuard data loaded:", appData);

        updateObjectCount();

        renderObjects();

        renderAlerts();

        updateRiskPanel();

        if (window.initializeEarth) {
            window.initializeEarth(appData.objects);
        }

    } catch (error) {

        console.error("Could not load data:", error);

    }

}


/* =========================================
   OBJECT COUNT
========================================= */

function updateObjectCount() {

    const count = appData.objects.length;

    document.getElementById("object-count").textContent = count;

    document.getElementById("tracked-count").textContent =
        `${count} objects tracked`;
}


/* =========================================
   RENDER OBJECTS
========================================= */

function renderObjects() {

    const list = document.getElementById("object-list");

    const searchTerm =
        document
            .getElementById("search-input")
            .value
            .toLowerCase();

    let filteredObjects = appData.objects.filter(object => {

        const matchesFilter =
            currentFilter === "all" ||
            object.type === currentFilter;

        const matchesSearch =
            object.name
                .toLowerCase()
                .includes(searchTerm);

        return matchesFilter && matchesSearch;

    });


    list.innerHTML = "";


    filteredObjects.forEach((object, index) => {

        const card = document.createElement("div");

        card.className = "object-card";

        if (index === 0) {
            card.classList.add("selected");
        }


        const icon =
            object.type === "debris"
                ? "☄"
                : "🛰";


        card.innerHTML = `

            <div class="object-icon ${
                object.type === "debris"
                    ? "debris"
                    : ""
            }">
                ${icon}
            </div>

            <div class="object-info">

                <strong>
                    ${object.name}
                </strong>

                <small class="${
                    object.type === "debris"
                        ? "debris-type"
                        : "object-type"
                }">
                    ${object.type.toUpperCase()}
                </small>

                <small>
                    Altitude: ${object.altitude} km
                </small>

            </div>

            <span class="status-dot ${
                object.risk === "medium"
                    ? "warning"
                    : ""
            }"></span>

        `;


        card.addEventListener("click", () => {

            selectObject(object);

        });


        list.appendChild(card);

    });

}


/* =========================================
   SELECT OBJECT
========================================= */

function selectObject(object) {

    console.log("Selected:", object);

    if (window.focusObject) {
        window.focusObject(object);
    }

}


/* =========================================
   FILTERS
========================================= */

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", () => {

        document
            .querySelectorAll(".filter")
            .forEach(btn =>
                btn.classList.remove("active")
            );

        button.classList.add("active");

        currentFilter =
            button.dataset.filter;

        renderObjects();

    });

});


/* =========================================
   SEARCH
========================================= */

document
    .getElementById("search-input")
    .addEventListener("input", () => {

        renderObjects();

    });


/* =========================================
   ALERT TABLE
========================================= */

function renderAlerts() {

    const table =
        document.getElementById("alert-table");

    table.innerHTML = "";


    appData.alerts.forEach(alert => {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>
                ${alert.object1}
            </td>

            <td>
                ${alert.object2}
            </td>

            <td>
                ${alert.distance}
            </td>

            <td>
                ${alert.time}
            </td>

            <td>

                <span class="risk-badge risk-${alert.risk}">
                    ${alert.risk.toUpperCase()}
                </span>

            </td>

            <td>
                ${alert.status}
            </td>

        `;


        table.appendChild(row);

    });

}


/* =========================================
   RISK PANEL
========================================= */

function updateRiskPanel() {

    const highestRisk =
        appData.alerts.find(
            alert => alert.risk === "high"
        );

    if (!highestRisk) {
        return;
    }


    document.getElementById("risk-debris")
        .textContent = highestRisk.object1;


    document.getElementById("risk-satellite")
        .textContent = highestRisk.object2;


    document.getElementById("closest-distance")
        .textContent = highestRisk.distance;


    document.getElementById("time-approach")
        .textContent = highestRisk.time;

}


/* =========================================
   UTC CLOCK
========================================= */

function updateClock() {

    const now = new Date();

    const time =
        now.toISOString()
            .substring(11, 19);

    document.getElementById("current-time")
        .textContent = `${time} UTC`;

    document.getElementById("last-update")
        .textContent = `${time} UTC`;

}


setInterval(updateClock, 1000);

updateClock();


/* =========================================
   START APP
========================================= */

loadData();