import { z } from "zod";
import { getGear as getGearClient } from "../stravaClient.js";

const GetGearInputSchema = z.object({
    gearId: z.string().describe("The gear ID (e.g. 'b12345' for bike, 'g12345' for shoes). Find it in activity details via get-activity-details."),
});

type GetGearInput = z.infer<typeof GetGearInputSchema>;

export const getGear = {
    name: "get-gear",
    description: "Fetches details for a bike or pair of shoes: name, brand, model, total distance (mileage).",
    inputSchema: GetGearInputSchema,
    execute: async ({ gearId }: GetGearInput) => {
        const token = process.env.STRAVA_ACCESS_TOKEN;

        if (!token || token === 'YOUR_STRAVA_ACCESS_TOKEN_HERE') {
            return {
                content: [{ type: "text" as const, text: "❌ Configuration Error: STRAVA_ACCESS_TOKEN is missing or not set." }],
                isError: true,
            };
        }

        try {
            const gear = await getGearClient(token, gearId);
            const distanceKm = typeof gear.converted_distance === 'number'
                ? gear.converted_distance.toFixed(1)
                : (typeof gear.distance === 'number' ? (gear.distance as number / 1000).toFixed(1) : '?');
            return {
                content: [{
                    type: "text" as const,
                    text: `🚲 **${gear.name}** (ID: ${gear.id})\nBrand: ${gear.brand_name ?? '—'} ${gear.model_name ?? ''}\nTotal distance: ${distanceKm} km\nPrimary: ${gear.primary}`
                }]
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
            return {
                content: [{ type: "text" as const, text: `❌ Failed to fetch gear ${gearId}: ${errorMessage}` }],
                isError: true,
            };
        }
    }
};
