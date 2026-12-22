
/* ========================================
   HealthConnect AI
   Healthcare Resource Management
======================================== */

// Stores the loaded healthcare resources and educational topics.
let healthResources = [];
let healthTopics = [];


/**
 * Loads healthcare resources from the JSON file.
 */
async function loadHealthResources() {
    try {
        const response = await fetch(
            new URL("./data/health-resources.json", import.meta.url)
        );

        if (!response.ok) {
            throw new Error(
                `HTTP error: ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data.resources)) {
            throw new Error("Invalid resource dataset");
        }

        healthResources = data.resources;

        console.log(
            `Loaded ${healthResources.length} healthcare resources.`
        );

        return healthResources;

    } catch (error) {
        console.error(
            "Failed to load healthcare resources:",
            error
        );

        throw error;
    }
}


/**
 * Returns all available healthcare resources.
 */
function getHealthResources() {
    return [...healthResources];
}


/**
 * Searches healthcare resources using keywords.
 */
function searchHealthResources(query) {

    if (typeof query !== "string") {
        return [];
    }

    const searchTerm = query
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

    if (!searchTerm) {
        return getHealthResources();
    }

    // Community assistance is outside the local directory's scope.
    const foodAssistancePattern =
        /\b(food assistance|food aid|food stamps?|food banks?|food pantr(?:y|ies)|snap|wic|nutrition assistance|nutrition benefits|grocery assistance|free food|food insecurity)\b/;

    if (foodAssistancePattern.test(searchTerm)) {
        return [];
    }

    // Escape special characters for safe regular expression matching.
    const escapedTerm = searchTerm.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

    const searchPattern = new RegExp(
        `\\b${escapedTerm}\\b`,
        "i"
    );

    // Rank resources according to the relevance of matching fields.
    return healthResources
        .map(resource => {

            let score = 0;

            if (searchPattern.test(resource.name || "")) {
                score += 5;
            }

            if (searchPattern.test(resource.organization || "")) {
                score += 4;
            }

            if (searchPattern.test(resource.category || "")) {
                score += 3;
            }

            if ((resource.topics || []).some(
                topic => searchPattern.test(topic)
            )) {
                score += 5;
            }

            if (searchPattern.test(resource.description || "")) {
                score += 1;
            }

            return { resource, score };

        })
        .filter(result => result.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(result => result.resource);
}


/**
 * Retrieves a specific resource using its ID.
 */
function getResourceById(id) {

    return healthResources.find(
        resource => resource.id === id
    ) || null;
}


/**
 * Retrieves all available resource categories.
 */
function getResourceCategories() {

    return [
        ...new Set(
            healthResources.map(
                resource => resource.category
            )
        )
    ];
}


/**
 * Displays healthcare resources on the website.
 */
function renderResources(resources) {

    const grid = document.getElementById("resource-grid");
    const count = document.getElementById("resource-count");
    const noResources = document.getElementById("no-resources");

    grid.replaceChildren();

    count.textContent =
        `Showing ${resources.length} of ${healthResources.length} resources`;

    noResources.hidden = resources.length !== 0;

    // Text-based organization identifiers for presentation.
    const resourceInitials = {
        "medlineplus": "M",
        "cdc": "CDC",
        "nih": "NIH",
        "who": "WHO",
        "nimh": "NIMH",
        "hrsa": "HRSA",
        "fda": "FDA",
        "healthcare-gov": "HC"
    };

    resources.forEach(resource => {

        const card = document.createElement("article");
        card.className = "resource-card";

        // Organization identifier.
        const icon = document.createElement("div");
        icon.className = "resource-icon";

        icon.textContent =
            resourceInitials[resource.id] ||
            resource.name.charAt(0).toUpperCase();

        icon.setAttribute("aria-hidden", "true");

        // Resource heading.
        const title = document.createElement("h3");
        title.textContent = resource.name;

        // Resource category.
        const category = document.createElement("span");
        category.className = "resource-category";
        category.textContent = resource.category;

        // Resource description.
        const description = document.createElement("p");
        description.className = "resource-description";
        description.textContent = resource.description;

        card.append(icon, title, category, description);

        // Official website link.
        try {

            const url = new URL(resource.url);

            if (url.protocol === "https:") {

                const link = document.createElement("a");

                link.className = "resource-link";
                link.href = url.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                link.textContent = "Visit official website ↗";

                link.setAttribute(
                    "aria-label",
                    `Visit ${resource.name} official website (opens in a new tab)`
                );

                card.appendChild(link);
            }

        } catch (error) {

            console.warn(
                "Invalid resource URL:",
                resource.id
            );
        }

        grid.appendChild(card);

    });
}


/**
 * Populates the category dropdown.
 */
function populateCategoryFilter() {

    const filter = document.getElementById("category-filter");

    getResourceCategories().forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        filter.appendChild(option);

    });
}


/**
 * Filters resources based on search and category.
 */
function filterResources() {

    const query =
        document.getElementById("resource-search").value;

    const category =
        document.getElementById("category-filter").value;

    let results = searchHealthResources(query);

    if (category !== "all") {

        results = results.filter(
            resource => resource.category === category
        );

    }

    renderResources(results);
}


/**
 * Connects the search and category controls.
 */
function initializeResourceDirectory() {

    populateCategoryFilter();

    renderResources(getHealthResources());

    document
        .getElementById("resource-search")
        .addEventListener("input", filterResources);

    document
        .getElementById("category-filter")
        .addEventListener("change", filterResources);
}


/**
 * Initializes HealthConnect AI.
 */
async function initializeHealthConnect() {

    console.log("Initializing HealthConnect AI...");

    try {
        await loadHealthResources();

        initializeResourceDirectory();

        console.log("HealthConnect AI initialized.");
        console.log(
            "Available categories:",
            getResourceCategories()
        );

    } catch (error) {
        console.error(
            "HealthConnect AI initialization failed."
        );
    }
}


/**
 * Initializes the website only in a browser environment.
 * Allows the module to be imported by Node.js automated tests
 * without requiring a browser document.
 */
if (typeof document !== "undefined") {

    const initializePage = () => {

        if (document.getElementById("resource-grid")) {
            initializeHealthConnect();
        }

    };

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializePage
        );

    } else {

        initializePage();

    }
}


/**
 * Loads the curated health education dataset.
 */
async function loadHealthTopics() {

    const response = await fetch(
        new URL("./data/health-topics.json", import.meta.url)
    );

    if (!response.ok) {
        throw new Error(
            `HTTP error: ${response.status}`
        );
    }

    const data = await response.json();

    if (!Array.isArray(data.topics)) {
        throw new Error("Invalid health topic dataset");
    }

    healthTopics = data.topics;

    console.log(
        `Loaded ${healthTopics.length} health topics.`
    );

    return healthTopics;
}


/**
 * Returns all available educational topics.
 */
function getHealthTopics() {

    return [...healthTopics];
}


/**
 * Searches educational topics using keywords.
 */
function searchHealthTopics(query) {

    if (typeof query !== "string") {
        return [];
    }

    const searchTerm = query.trim().toLowerCase();

    if (!searchTerm) {
        return [];
    }

    return healthTopics.filter(topic => {

        const searchableText = [
            topic.title,
            topic.category,
            ...topic.keywords
        ].join(" ").toLowerCase();

        return searchableText.includes(searchTerm);

    });
}


/**
 * Retrieves publicly available partner information
 * directly from the website.
 */
function getPartnerInformation() {

    // Safely handle environments without a browser document.
    if (typeof document === "undefined") {
        return null;
    }

    const link = document.getElementById(
        "communitycare-partner-link"
    );

    if (!link) {
        return null;
    }

    return {
        name: "CommunityCare AI",
        description:
            "Public resource navigation for affordable healthcare, " +
            "health coverage, mental health support and community assistance.",
        url: link.href
    };
}


/**
 * Exposes HealthConnect's public resource operations
 * for integration with the agent runtime.
 */
export class App {

    static page = Object.freeze({

        loadHealthResources,
        getHealthResources,
        searchHealthResources,
        getResourceById,
        getResourceCategories,

        loadHealthTopics,
        getHealthTopics,
        searchHealthTopics,

        getPartnerInformation

    });

}
