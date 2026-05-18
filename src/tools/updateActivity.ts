import { z } from "zod";
import { updateActivity as updateActivityClient } from "../stravaClient.js";

const UpdateActivityInputSchema = z.object({
    activityId: z.number().int().positive().describe("The ID of the activity to update."),
    name: z.string().optional().describe("New name for the activity."),
    description: z.string().optional().describe("New description for the activity."),
    sport_type: z.string().optional().describe("Sport type e.g. Ride, Run, Hike, VirtualRide, Walk, Swim."),
    gear_id: z.string().optional().describe("Gear ID to associate (bike or shoes). Use 'none' to unset."),
    commute: z.boolean().optional().describe("Mark as commute."),
});

type UpdateActivityInput = z.infer<typeof UpdateActivityInputSchema>;

export const updateActivity = {
    name: "update-activity",
    description: "Updates an activity's name, description, sport type, gear, or commute status.",
    inputSchema: UpdateActivityInputSchema,
    execute: async ({ activityId, name, description, sport_type, gear_id, commute }: UpdateActivityInput) => {
        const token = process.env.STRAVA_ACCESS_TOKEN;

        if (!token || token === 'YOUR_STRAVA_ACCESS_TOKEN_HERE') {
            return {
                content: [{ type: "text" as const, text: "❌ Configuration Error: STRAVA_ACCESS_TOKEN is missing or not set." }],
                isError: true,
            };
        }

        try {
            const params: Record<string, unknown> = {};
            if (name !== undefined) params.name = name;
            if (description !== undefined) params.description = description;
            if (sport_type !== undefined) params.sport_type = sport_type;
            if (gear_id !== undefined) params.gear_id = gear_id;
            if (commute !== undefined) params.commute = commute;

            const result = await updateActivityClient(token, activityId, params);
            return {
                content: [{
                    type: "text" as const,
                    text: `✅ Activity ${activityId} updated.\nName: ${result.name}\nType: ${result.sport_type}\nGear: ${result.gear_id ?? 'none'}\nCommute: ${result.commute}`
                }]
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
            return {
                content: [{ type: "text" as const, text: `❌ Failed to update activity ${activityId}: ${errorMessage}` }],
                isError: true,
            };
        }
    }
};
