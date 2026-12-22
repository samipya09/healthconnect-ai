import { App } from "./script.js";

/**
 * Registers HealthConnect AI's public read-only
 * healthcare resource tools.
 */
export function registerActions(actions) {

    const page = App.page;

    // Tool 1: Retrieve all healthcare resources.
    actions.register({

        name: "get_health_resources",

        description:
            "Retrieve the public healthcare resource directory. " +
            "Use this when the visitor asks which resources are available.",

        effect: "read",

        inputSchema: {
            type: "object",
            properties: {},
            additionalProperties: false
        },

        execute: async () => {

            await page.loadHealthResources();

            return {
                ok: true,
                resources: page.getHealthResources()
            };

        }

    });

    // Tool 2: Search healthcare resources.
    actions.register({

        name: "search_health_resources",

        description:
            "Search the public resource directory using a short " +
            "health topic or keyword. Do not include personal information. " +
            "Results contain resource descriptions and links, not medical articles.",

        effect: "read",

        inputSchema: {
            type: "object",
            properties: {
                query: {
                    type: "string",
                    description: "A general health topic or keyword."
                }
            },
            required: ["query"],
            additionalProperties: false
        },

        execute: async ({ query }) => {

            if (typeof query !== "string" || !query.trim()) {

                return {
                    ok: false,
                    reason: "A search keyword is required."
                };

            }

            await page.loadHealthResources();

            const resources =
                page.searchHealthResources(query);

            return {
                ok: true,
                query: query,
                count: resources.length,
                resources: resources
            };

        }

    });

    // Tool 3: Retrieve a resource by its ID.
    actions.register({

        name: "get_resource_by_id",

        description:
            "Retrieve details about a specific healthcare resource " +
            "using an ID obtained from the resource directory.",

        effect: "read",

        inputSchema: {
            type: "object",
            properties: {
                id: {
                    type: "string",
                    description: "The resource's unique ID."
                }
            },
            required: ["id"],
            additionalProperties: false
        },

        execute: async ({ id }) => {

            await page.loadHealthResources();

            const resource = page.getResourceById(id);

            if (!resource) {

                return {
                    ok: false,
                    reason: "Healthcare resource not found."
                };

            }

            return {
                ok: true,
                resource: resource
            };

        }

    });

    // Tool 4: Retrieve resource categories.
    actions.register({

        name: "get_resource_categories",

        description:
            "Retrieve all healthcare resource categories " +
            "available in the public directory.",

        effect: "read",

        inputSchema: {
            type: "object",
            properties: {},
            additionalProperties: false
        },

        execute: async () => {

            await page.loadHealthResources();

            return {
                ok: true,
                categories: page.getResourceCategories()
            };

        }

    });

    // Tool 5: Retrieve available educational topics.
actions.register({

    name: "get_health_topics",

    description:
        "Retrieve the available curated health education topics. " +
        "Use this when the visitor asks what health topics " +
        "the website can explain.",

    effect: "read",

    inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
    },

    execute: async () => {

        await page.loadHealthTopics();

        const topics = page.getHealthTopics().map(topic => ({
            id: topic.id,
            title: topic.title,
            category: topic.category
        }));

        return {
            ok: true,
            count: topics.length,
            topics
        };

    }

});


// Tool 6: Search curated educational information.
actions.register({

    name: "search_health_topics",

    description:
        "Search the curated health education knowledge base. " +
        "Use a short general health keyword without personal data. " +
        "Returns educational summaries, key points and source URLs. " +
        "Call this in each turn requiring a health explanation.",

    effect: "read",

    inputSchema: {
        type: "object",

        properties: {
            query: {
                type: "string",
                description: "A general health topic or keyword."
            }
        },

        required: ["query"],
        additionalProperties: false
    },

    execute: async ({ query }) => {

        if (typeof query !== "string" || !query.trim()) {

            return {
                ok: false,
                reason: "A health topic is required."
            };

        }

        await page.loadHealthTopics();

        const topics = page.searchHealthTopics(query);

        return {
            ok: true,
            count: topics.length,
            topics
        };

    }

});
// Tool 7: Retrieve public partner information.

actions.register({

    name: "get_partner_information",

    description:
        "Retrieve the public CommunityCare AI partner name, " +
        "description and website URL. Use this when the visitor " +
        "asks about the partner or needs its website link.",

    effect: "read",

    inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
    },

    execute: async () => {

        const partner = page.getPartnerInformation();

        if (!partner) {

            return {
                ok: false,
                reason: "Partner information is unavailable."
            };

        }

        return {
            ok: true,
            partner
        };

    }

});
}