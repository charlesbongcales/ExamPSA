
// ======================================
// CONFIGURATION
// ======================================

const API_URL =
    "https://countriesnow.space/api/v0.1/countries/iso";

const FLAG_URL = "https://flagcdn.com/w80/";

const ITEMS_PER_PAGE = 10;

// ======================================
// HTML ELEMENTS
// ======================================

const countryList = document.getElementById("country-list");
const status = document.getElementById("status");
const search = document.getElementById("search");
const refresh = document.getElementById("refresh");
const pagination = document.getElementById("pagination");


const totalCount = document.getElementById("total-count");
const resultCount = document.getElementById("result-count");
const dataStatus = document.getElementById("data-status");

const emptyState = document.getElementById("empty-state");

const modal = document.getElementById("modal");
const closeModal = document.getElementById("close-modal");

// ======================================
// VARIABLES
// ======================================

let countries = [];
let filteredCountries = [];
let currentPage = 1;

// ======================================
// FETCH COUNTRIES FROM API
// ======================================

async function fetchCountries() {

    status.textContent = "Connecting to API...";
    countryList.innerHTML = "";
    emptyState.classList.add("hidden");
    pagination.innerHTML = "";

    refresh.disabled = true;

    dataStatus.textContent = "Loading";
    totalCount.textContent = "--";
    resultCount.textContent = "--";

    // Loading skeletons
    for (let i = 0; i < ITEMS_PER_PAGE; i++) {

        const skeleton = document.createElement("div");
        skeleton.className = "skeleton";

        countryList.appendChild(skeleton);

    }

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("HTTP Error: " + response.status);
        }

        const result = await response.json();

        // Validate API response
        if (
            result.error ||
            !Array.isArray(result.data)
        ) {
            throw new Error(
                result.msg || "Invalid API response"
            );
        }

        // Store country data
        countries = result.data.filter(country =>
            country && country.name
        );

        // Sort countries alphabetically
        countries.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

        filteredCountries = [...countries];

        currentPage = 1;

        // Update statistics
        totalCount.textContent = countries.length;
        resultCount.textContent = countries.length;
        dataStatus.textContent = "Online";

        // Display countries
        displayCountries();

        status.textContent =
            "Successfully loaded " + countries.length + " countries.";

    } catch (error) {

        console.error("API Error:", error);

        countries = [];
        filteredCountries = [];

        countryList.innerHTML = "";
        pagination.innerHTML = "";

        dataStatus.textContent = "Offline";
        totalCount.textContent = "0";
        resultCount.textContent = "0";

        status.textContent =
            "Unable to load countries. Please try again.";

        // Show retry button
        const retryButton = document.createElement("button");

        retryButton.textContent = "Try Again";
        retryButton.className = "refresh-btn";

        retryButton.addEventListener(
            "click",
            fetchCountries
        );

        countryList.appendChild(retryButton);

    } finally {

        refresh.disabled = false;

    }

}

// ======================================
// DISPLAY COUNTRIES
// ======================================

function displayCountries() {

    countryList.innerHTML = "";

    const totalPages = Math.ceil(
        filteredCountries.length / ITEMS_PER_PAGE
    );

    resultCount.textContent = filteredCountries.length;

    // No search results
    if (filteredCountries.length === 0) {

        emptyState.classList.remove("hidden");
        pagination.innerHTML = "";

        status.textContent = "No results found.";

        return;

    }

    emptyState.classList.add("hidden");

    // Validate current page
    currentPage = Math.min(
        Math.max(currentPage, 1),
        totalPages
    );

    // Calculate pagination range
    const startIndex =
        (currentPage - 1) * ITEMS_PER_PAGE;

    const endIndex =
        startIndex + ITEMS_PER_PAGE;

    // Get only 10 countries
    const pageCountries =
        filteredCountries.slice(startIndex, endIndex);

    // Render country cards
    pageCountries.forEach(country => {

        const name = country.name || "Unknown";
        const iso2 = country.Iso2 || "";
        const iso3 = country.Iso3 || "N/A";

        const card = document.createElement("div");
        card.className = "country-card";

        // ------------------------------
        // COUNTRY FLAG
        // ------------------------------

        const flagContainer = document.createElement("div");
        flagContainer.className = "flag-container";

        if (iso2) {

            const flag = document.createElement("img");

            flag.src =
                FLAG_URL + iso2.toLowerCase() + ".png";

            flag.alt = name + " flag";
            flag.loading = "lazy";

            flag.onerror = function() {

                flag.remove();

                const fallback = document.createElement("span");

                fallback.className = "flag-fallback";
                fallback.textContent = "🌐";

                flagContainer.appendChild(fallback);

            };

            flagContainer.appendChild(flag);

        } else {

            flagContainer.textContent = "🌐";

        }

        // ------------------------------
        // COUNTRY INFORMATION
        // ------------------------------

        const info = document.createElement("div");
        info.className = "country-info";

        const heading = document.createElement("h3");
        heading.textContent = name;

        const code2 = document.createElement("p");
        code2.textContent = "ISO2: " + (iso2 || "N/A");

        const code3 = document.createElement("p");
        code3.textContent = "ISO3: " + iso3;

        info.appendChild(heading);
        info.appendChild(code2);
        info.appendChild(code3);

        // ------------------------------
        // CARD ARROW
        // ------------------------------

        const arrow = document.createElement("span");

        arrow.className = "country-arrow";
        arrow.textContent = "›";

        // Append elements
        card.appendChild(flagContainer);
        card.appendChild(info);
        card.appendChild(arrow);

        // Open country details
        card.addEventListener("click", function() {

            showCountryDetails(country);

        });

        countryList.appendChild(card);

    });

    // Update status message
    status.textContent =
        `Showing ${startIndex + 1}-${Math.min(
            endIndex,
            filteredCountries.length
        )} of ${filteredCountries.length} countries`;

    // Display pagination controls
    renderPagination(totalPages);

}

// ======================================
// PAGINATION CONTROLS
// ======================================

function renderPagination(totalPages) {

    pagination.innerHTML = "";

    if (totalPages <= 1) {
        return;
    }

    // ------------------------------
    // PREVIOUS BUTTON
    // ------------------------------

    const previousButton = document.createElement("button");

    previousButton.textContent = "← Previous";
    previousButton.className = "page-btn";

    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", function() {

        if (currentPage > 1) {

            currentPage--;

            displayCountries();

        }

    });

    pagination.appendChild(previousButton);

    // ------------------------------
    // PAGE NUMBERS
    // ------------------------------

    for (let i = 1; i <= totalPages; i++) {

        const pageButton = document.createElement("button");

        pageButton.textContent = i;
        pageButton.className = "page-btn";

        if (i === currentPage) {

            pageButton.classList.add("active");

        }

        pageButton.addEventListener("click", function() {

            currentPage = i;

            displayCountries();

        });

        pagination.appendChild(pageButton);

    }

    // ------------------------------
    // NEXT BUTTON
    // ------------------------------

    const nextButton = document.createElement("button");

    nextButton.textContent = "Next →";
    nextButton.className = "page-btn";

    nextButton.disabled = currentPage === totalPages;

    nextButton.addEventListener("click", function() {

        if (currentPage < totalPages) {

            currentPage++;

            displayCountries();

        }

    });

    pagination.appendChild(nextButton);

}

// ======================================
// SEARCH COUNTRIES
// ======================================

search.addEventListener("input", function() {

    const keyword = search.value.toLowerCase().trim();

    filteredCountries = countries.filter(country => {

        const name = (country.name || "").toLowerCase();
        const iso2 = (country.Iso2 || "").toLowerCase();
        const iso3 = (country.Iso3 || "").toLowerCase();

        return (
            name.includes(keyword) ||
            iso2.includes(keyword) ||
            iso3.includes(keyword)
        );

    });

    // Reset pagination after searching
    currentPage = 1;

    displayCountries();

});

// ======================================
// COUNTRY DETAILS MODAL
// ======================================

function showCountryDetails(country) {

    const name = country.name || "Unknown";
    const iso2 = country.Iso2 || "";
    const iso3 = country.Iso3 || "N/A";

    document.getElementById("modal-name").textContent = name;

    document.getElementById("modal-iso2").textContent =
        iso2 || "N/A";

    document.getElementById("modal-iso3").textContent =
        iso3;

    const modalFlag = document.getElementById("modal-flag");

    modalFlag.innerHTML = "";

    if (iso2) {

        const image = document.createElement("img");

        image.src =
            FLAG_URL + iso2.toLowerCase() + ".png";

        image.alt = name + " flag";

        image.onerror = function() {

            image.remove();
            modalFlag.textContent = "🌐";

        };

        modalFlag.appendChild(image);

    } else {

        modalFlag.textContent = "🌐";

    }

    modal.classList.remove("hidden");

}

// ======================================
// CLOSE MODAL
// ======================================

closeModal.addEventListener("click", function() {

    modal.classList.add("hidden");

});

modal.addEventListener("click", function(event) {

    if (event.target === modal) {

        modal.classList.add("hidden");

    }

});

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        modal.classList.add("hidden");

    }

});

// ======================================
// REFRESH BUTTON
// ======================================

refresh.addEventListener("click", fetchCountries);

// ======================================
// INITIALIZE APPLICATION
// ======================================

fetchCountries();
