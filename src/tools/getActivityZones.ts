import { z } from "zod";
import { getActivityZones as getZonesClient } from "../stravaClient.js";

const GetActivityZonesInputSchema = z.object({
    activityId: z.number().int().positive().describe("The ID of the activity."),
});

type GetActivityZonesInput = z.infer<typeof GetActivityZonesInputSchema>;

export const getActivityZones = {
    name: "get-activity-zones",
    description: "Returns time spent in each heart rate (and power, if available) zone for a specific activity.",
    inputSchema: GetActivityZonesInputSchema,
    execute: async ({ activityId }: GetActivityZonesInput) => {
        const token = process.env.STRAVA_ACCESS_TOKEN;

        if (!token || token === 'YOUR_STRAVA_ACCESS_TOKEN_HERE') {
            return {
                content: [{ type: "text" as const, text: "❌ Configuration Error: STRAVA_ACCESS_TOKEN is missing or not set." }],
                isError: true,
            };
        }

        try {
            const zones = await getZonesClient(token, activityId);
            if (!zones || zones.length === 0) {
                return {
                    content: [{ type: "text" as const, text: "No zone data available (requires heart rate monitor data on this activity)." }]
                };
            }
            const lines = zones.map((zone) => {
                const type = zone.type as string;
                const buckets = zone.distribution_buckets as Array<{ min: number; max: number; time: number }>;
                const bucketLines = buckets.map((b, i) =>
                    `  Z${i + 1} (${b.min}–${b.max === -1 ? '∞' : b.max}): ${Math.round(b.time / 60)} min`
                );
                return `**${type.toUpperCase()} zones:**\n${bucketLines.join('\n')}`;
            });
            return {
                content: [{ type: "text" as const, text: lines.join('\n\n') }]
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
            return {
                content: [{ type: "text" as const, text: `❌ Failed to fetch zones for activity ${activityId}: ${errorMessage}` }],
                isError: true,
            };
        }
    }
};
