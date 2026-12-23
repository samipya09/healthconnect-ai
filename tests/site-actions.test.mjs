
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { App } from "../script.js";
import { registerActions } from "../site-actions.js";


/* ========================================
   HealthConnect AI
   Automated Website Action Tests
======================================== */

const actions = new Map();

const originalFetch = globalThis.fetch;

const originalDocument = globalThis.document;

const partnerURL = "https://communitycare-agentic.netlify.app/";


/* ========================================
   Test Environment
======================================== */

before(() => {

    // Allow Node.js to load local JSON datasets.
    globalThis.fetch = async (input) => {

        const url = input instanceof URL
            ? input
            : new URL(input, import.meta.url);

        if (url.protocol !== "file:") {
            throw new Error(
                "External network requests are disabled during tests."
            );
        }

        const content = await readFile(url, "utf8");

        return {
            ok: true,
            status: 200,
            json: async () => JSON.parse(content)
        };
    };

    // Register website actions in a local test registry.
    registerActions({

        register(action) {

            if (actions.has(action.name)) {
                throw new Error(
                    `Duplicate action: ${action.name}`
                );
            }

            actions.set(action.name, action);
        }

    });

});


after(() => {

    globalThis.fetch = originalFetch;

    if (originalDocument === undefined) {
        delete globalThis.document;
    } else {
        globalThis.document = originalDocument;
    }

});


/**
 * Executes a registered website action.
 */
async function execute(name, args = {}) {

    const action = actions.get(name);

    assert.ok(
        action,
        `Action not registered: ${name}`
    );

    return action.execute(args);
}


/* ========================================
   Group 1: Action Registration
======================================== */

// Test 1
test("Registers exactly seven website actions", () => {

    assert.equal(actions.size, 7);

});


// Test 2
test("Registers all required website action names", () => {

    const expected = [
        "get_health_resources",
        "search_health_resources",
        "get_resource_by_id",
        "get_resource_categories",
        "get_health_topics",
        "search_health_topics",
        "get_partner_information"
    ];

    assert.deepEqual(
        [...actions.keys()].sort(),
        expected.sort()
    );

});


// Test 3
test("All website actions are read-only", () => {

    for (const action of actions.values()) {
        assert.equal(action.effect, "read");
    }

});


// Test 4
test("Every website action has an input schema and handler", () => {

    for (const action of actions.values()) {

        assert.ok(action.inputSchema);

        assert.equal(
            action.inputSchema.type,
            "object"
        );

        assert.equal(
            typeof action.execute,
            "function"
        );

    }

});


/* ========================================
   Group 2: Healthcare Resource Directory
======================================== */

// Test 5
test("Returns all eight healthcare resources", async () => {

    const result = await execute(
        "get_health_resources"
    );

    assert.equal(result.ok, true);

    assert.equal(result.resources.length, 8);

});


// Test 6
test("Healthcare resources have unique IDs", async () => {

    const result = await execute(
        "get_health_resources"
    );

    const ids = result.resources.map(
        resource => resource.id
    );

    assert.equal(
        new Set(ids).size,
        ids.length
    );

});


// Test 7
test("Healthcare resources contain required information", async () => {

    const result = await execute(
        "get_health_resources"
    );

    for (const resource of result.resources) {

        assert.ok(resource.id);
        assert.ok(resource.name);
        assert.ok(resource.organization);
        assert.ok(resource.category);
        assert.ok(resource.description);
        assert.ok(resource.url);

        assert.ok(
            Array.isArray(resource.topics)
        );

    }

});


// Test 8
test("Healthcare resource URLs use HTTPS", async () => {

    const result = await execute(
        "get_health_resources"
    );

    for (const resource of result.resources) {

        assert.equal(
            new URL(resource.url).protocol,
            "https:"
        );

    }

});


// Test 9
test("Retrieves MedlinePlus using its resource ID", async () => {

    const result = await execute(
        "get_resource_by_id",
        { id: "medlineplus" }
    );

    assert.equal(result.ok, true);

    assert.equal(
        result.resource.id,
        "medlineplus"
    );

    assert.ok(
        result.resource.url.includes(
            "medlineplus.gov"
        )
    );

});


// Test 10
test("Rejects an unknown healthcare resource ID", async () => {

    const result = await execute(
        "get_resource_by_id",
        { id: "nonexistent-resource" }
    );

    assert.equal(result.ok, false);

    assert.ok(result.reason);

});


// Test 11
test("Returns unique healthcare resource categories", async () => {

    const result = await execute(
        "get_resource_categories"
    );

    assert.equal(result.ok, true);

    assert.ok(result.categories.length > 0);

    assert.equal(
        new Set(result.categories).size,
        result.categories.length
    );

});


/* ========================================
   Group 3: Resource Search and Relevance
======================================== */

// Test 12
test("Searches for diabetes resources", async () => {

    const result = await execute(
        "search_health_resources",
        { query: "diabetes" }
    );

    assert.equal(result.ok, true);

    assert.ok(result.count > 0);

    assert.equal(
        result.count,
        result.resources.length
    );

});


// Test 13
test("Resource search is case-insensitive", async () => {

    const lower = await execute(
        "search_health_resources",
        { query: "diabetes" }
    );

    const upper = await execute(
        "search_health_resources",
        { query: "DIABETES" }
    );

    assert.deepEqual(
        lower.resources,
        upper.resources
    );

});


// Test 14
test("Resource search ignores surrounding whitespace", async () => {

    const normal = await execute(
        "search_health_resources",
        { query: "mental health" }
    );

    const padded = await execute(
        "search_health_resources",
        { query: "  mental health  " }
    );

    assert.deepEqual(
        normal.resources,
        padded.resources
    );

});


// Test 15
test("Rejects an empty resource search", async () => {

    const result = await execute(
        "search_health_resources",
        { query: "   " }
    );

    assert.equal(result.ok, false);

    assert.ok(result.reason);

});


// Test 16
test("Rejects a non-string resource search", async () => {

    const result = await execute(
        "search_health_resources",
        { query: 123 }
    );

    assert.equal(result.ok, false);

});


// Test 17
test("Unknown search terms return zero resources", async () => {

    const result = await execute(
        "search_health_resources",
        { query: "zzzz-nonexistent-topic-zzzz" }
    );

    assert.equal(result.ok, true);

    assert.equal(result.count, 0);

    assert.deepEqual(result.resources, []);

});


// Test 18
test("Community food assistance is excluded from local search", async () => {

    const queries = [
        "food assistance",
        "food stamps",
        "food bank",
        "SNAP",
        "WIC",
        "nutrition assistance",
        "grocery assistance",
        "food insecurity"
    ];

    for (const query of queries) {

        const result = await execute(
            "search_health_resources",
            { query }
        );

        assert.equal(
            result.ok,
            true,
            `Search failed for ${query}`
        );

        assert.equal(
            result.count,
            0,
            `Unexpected local result for ${query}`
        );

    }

});


// Test 19
test("Food safety remains a valid healthcare resource search", async () => {

    const result = await execute(
        "search_health_resources",
        { query: "food safety" }
    );

    assert.equal(result.ok, true);

    assert.ok(
        result.resources.some(
            resource => resource.id === "fda"
        )
    );

});


/* ========================================
   Group 4: Health Education Knowledge Base
======================================== */

// Test 20
test("Returns all three curated educational topics", async () => {

    const result = await execute(
        "get_health_topics"
    );

    assert.equal(result.ok, true);

    assert.equal(result.count, 3);

    assert.equal(result.topics.length, 3);

});


// Test 21
test("Retrieves curated dehydration information", async () => {

    const result = await execute(
        "search_health_topics",
        { query: "dehydration" }
    );

    assert.equal(result.ok, true);

    assert.ok(result.count > 0);

    assert.ok(
        result.topics.some(
            topic => topic.title
                .toLowerCase()
                .includes("dehydration")
        )
    );

});


// Test 22
test("Retrieves curated anxiety information", async () => {

    const result = await execute(
        "search_health_topics",
        { query: "anxiety" }
    );

    assert.equal(result.ok, true);

    assert.ok(
        result.topics.some(
            topic => topic.title
                .toLowerCase()
                .includes("anxiety")
        )
    );

});


// Test 23
test("Unavailable educational topics return no fabricated data", async () => {

    const result = await execute(
        "search_health_topics",
        { query: "zzzz-unknown-medical-topic-zzzz" }
    );

    assert.equal(result.ok, true);

    assert.equal(result.count, 0);

    assert.deepEqual(result.topics, []);

});


// Test 24
test("Rejects empty and invalid educational searches", async () => {

    for (const query of ["", "   ", null, 123]) {

        const result = await execute(
            "search_health_topics",
            { query }
        );

        assert.equal(result.ok, false);

        assert.ok(result.reason);

    }

});


/* ========================================
   Group 5: Partner Information
======================================== */

// Test 25
test("Partner action safely handles an unavailable document", async () => {

    delete globalThis.document;

    assert.equal(
        App.page.getPartnerInformation(),
        null
    );

    const result = await execute(
        "get_partner_information"
    );

    assert.equal(result.ok, false);

    assert.ok(result.reason);

});


// Test 26
test("Partner action retrieves the public website link", async () => {

    // Simulate the partner link in index.html.
    globalThis.document = {

        getElementById(id) {

            if (id === "communitycare-partner-link") {

                return {
                    href: partnerURL
                };

            }

            return null;

        }

    };

    try {

        const result = await execute(
            "get_partner_information"
        );

        assert.equal(result.ok, true);

        assert.equal(
            result.partner.name,
            "CommunityCare AI"
        );

        assert.equal(
            result.partner.url,
            partnerURL
        );

        assert.ok(result.partner.description);

    } finally {

        delete globalThis.document;

    }

});
