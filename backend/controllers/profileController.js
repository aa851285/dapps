import { MINIMUM_AGE } from "../utils/memberAge.js";
import {
    z
} from "zod";
import Profile from "../models/Profile.js";

const genderOptions = [
    "man",
    "woman",
    "nonbinary",
    "other",
];

const optionalText = (max) =>
    z.string().trim().max(max).optional();

const profileUpdateSchema = z.object({
    displayName: optionalText(60),
    bio: optionalText(1000),
    occupation: optionalText(100),
    education: optionalText(100),

    heightCm: z.number()
        .min(90)
        .max(250)
        .nullable()
        .optional(),

    relationshipGoal: z.enum([
        "",
        "long_term",
        "short_term",
        "marriage",
        "friendship",
        "figuring_out",
    ]).optional(),

    interests: z.array(
        z.string().trim().min(1).max(40)
    ).max(15).optional(),

    location: z.object({
        country: optionalText(100),
        state: optionalText(100),
        city: optionalText(100),
    }).strict().optional(),

    preferences: z.object({
        minAge: z.number().int().min(MINIMUM_AGE).max(100).optional(),
        maxAge: z.number().int().min(MINIMUM_AGE).max(100).optional(),
        maxDistanceKm: z.number()
            .min(1)
            .max(805)
            .optional(),

        showMe: z.array(
            z.enum(genderOptions)
        ).max(4).optional(),
    }).strict().optional(),

    visibility: z.object({
        showAge: z.boolean().optional(),
        showCity: z.boolean().optional(),
    }).strict().optional(),

    onboardingStep: z.number()
        .int()
        .min(1)
        .max(5)
        .optional(),
}).strict();

const sendError = (res, error) => {
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    }

    console.error("Profile error:", error.message);

    return res.status(500).json({
        success: false,
        message: "Something went wrong with your profile.",
    });
};

// Create an empty profile if one doesn't exist.
const findOrCreateProfile = async (userId) => {
    return Profile.findOneAndUpdate({
        user: userId
    }, {
        $setOnInsert: {
            user: userId
        }
    }, {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
    });
};

// GET /api/profile/me
export const getMyProfile = async (req, res) => {
    try {
        const profile = await findOrCreateProfile(
            req.user._id
        );

        return res.status(200).json({
            success: true,
            profile,
        });
    } catch (error) {
        return sendError(res, error);
    }
};

// PATCH /api/profile/me
export const updateMyProfile = async (req, res) => {
    try {
        const parsed = profileUpdateSchema.safeParse(
            req.body
        );

        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                message: parsed.error.issues[0].message,
            });
        }

        const data = parsed.data;
        const profile = await findOrCreateProfile(
            req.user._id
        );

        const simpleFields = [
            "displayName",
            "bio",
            "occupation",
            "education",
            "heightCm",
            "relationshipGoal",
        ];

        for (const field of simpleFields) {
            if (data[field] !== undefined) {
                profile[field] = data[field];
            }
        }

        if (data.interests !== undefined) {
            profile.interests = [
                ...new Set(data.interests),
            ];
        }

        if (data.location) {
            for (const [key, value] of Object.entries(
                    data.location
                )) {
                profile.location[key] = value;
            }
        }

        if (data.preferences) {
            for (const [key, value] of Object.entries(
                    data.preferences
                )) {
                profile.preferences[key] = value;
            }
        }

        if (data.visibility) {
            for (const [key, value] of Object.entries(
                    data.visibility
                )) {
                profile.visibility[key] = value;
            }
        }

        if (
            data.onboardingStep !== undefined &&
            !profile.onboarding.completed
        ) {
            profile.onboarding.currentStep =
                data.onboardingStep;
        }

        profile.completionPercentage =
            profile.calculateCompletion();


        if (
            profile.onboarding.completed &&
            profile.completionPercentage < 100
        ) {
            profile.onboarding.completed = false;
            profile.onboarding.completedAt = null;
            profile.visibility.discoverable = false;
        }


        // Only approved, fully onboarded profiles
        // may be discoverable.
        if (
            !profile.onboarding.completed ||
            profile.moderationStatus !== "approved"
        ) {
            profile.visibility.discoverable = false;
        }

        await profile.save();

        return res.status(200).json({
            success: true,
            message: "Profile saved successfully.",
            profile,
        });
    } catch (error) {
        return sendError(res, error);
    }
};

// POST /api/profile/complete
export const completeOnboarding = async (req, res) => {
    try {
        const profile = await findOrCreateProfile(
            req.user._id
        );

        profile.completionPercentage =
            profile.calculateCompletion();

        if (profile.completionPercentage < 100) {
            await profile.save();

            return res.status(400).json({
                success: false,
                message: "Complete all required profile fields and upload a profile photo.",
                completionPercentage: profile.completionPercentage,
            });
        }

        profile.onboarding.completed = true;
        profile.onboarding.currentStep = 5;
        profile.onboarding.completedAt =
            profile.onboarding.completedAt || new Date();

        // Never automatically approve profiles.
        profile.visibility.discoverable =
            profile.moderationStatus === "approved";

        await profile.save();

        return res.status(200).json({
            success: true,
            message: "Your dating profile is complete!",
            profile,
        });
    } catch (error) {
        return sendError(res, error);
    }
};