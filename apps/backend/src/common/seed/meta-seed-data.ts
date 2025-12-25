/**
 * SocialGym V15 - Chunk 06 Seed Data
 * Minimal viable seed data for content meta (categories, personas, missions, etc.)
 */

export const SEED_CATEGORIES = [
  {
    code: 'first_dates',
    name: 'First Dates',
    description: 'Practice conversation starters and first date scenarios',
    difficulty: 'EASY',
    displayOrder: 1,
  },
  {
    code: 'workplace',
    name: 'Workplace',
    description: 'Navigate professional social interactions',
    difficulty: 'MEDIUM',
    displayOrder: 2,
  },
  {
    code: 'long_term',
    name: 'Long-term Relationships',
    description: 'Deepen connection in established relationships',
    difficulty: 'HARD',
    displayOrder: 3,
  },
];

export const SEED_PERSONAS = [
  {
    code: 'casual_alex',
    name: 'Alex (Casual)',
    description: 'Laid-back and friendly, enjoys casual conversation',
    displayOrder: 1,
  },
  {
    code: 'confident_taylor',
    name: 'Taylor (Confident)',
    description: 'Direct and assertive, appreciates boldness',
    displayOrder: 2,
  },
  {
    code: 'shy_jordan',
    name: 'Jordan (Shy)',
    description: 'Reserved and thoughtful, responds well to warmth',
    displayOrder: 3,
  },
];

export const SEED_LOCATIONS = [
  {
    code: 'coffee_shop',
    name: 'Coffee Shop',
    description: 'Relaxed daytime setting, good for first meetings',
    displayOrder: 1,
  },
  {
    code: 'bar',
    name: 'Bar',
    description: 'Evening social setting with drinks',
    displayOrder: 2,
  },
  {
    code: 'park',
    name: 'Park',
    description: 'Outdoor casual setting for walks and talks',
    displayOrder: 3,
  },
];

export const SEED_OBJECTIVES = [
  {
    code: 'get_number',
    name: 'Get Their Number',
    description: 'Exchange contact information naturally',
    displayOrder: 1,
  },
  {
    code: 'plan_date',
    name: 'Plan a Date',
    description: 'Suggest and agree on plans for another meeting',
    displayOrder: 2,
  },
  {
    code: 'build_rapport',
    name: 'Build Rapport',
    description: 'Create a comfortable connection and vibe',
    displayOrder: 3,
  },
];

export const SEED_AI_STYLES = [
  {
    code: 'playful',
    name: 'Playful & Teasing',
    description: 'Fun and lighthearted with playful banter',
    displayOrder: 1,
  },
  {
    code: 'serious',
    name: 'Serious & Thoughtful',
    description: 'Deep and meaningful conversation style',
    displayOrder: 2,
  },
  {
    code: 'mysterious',
    name: 'Mysterious',
    description: 'Intriguing and somewhat reserved',
    displayOrder: 3,
  },
];

export const SEED_MISSIONS = [
  {
    categoryCode: 'first_dates',
    title: 'Coffee Shop Opener',
    description: 'Start a conversation with someone at a coffee shop',
    difficulty: 'EASY',
    objectiveCode: 'build_rapport',
    displayOrder: 1,
  },
  {
    categoryCode: 'first_dates',
    title: 'Get the Number',
    description: 'Successfully exchange contact information',
    difficulty: 'MEDIUM',
    objectiveCode: 'get_number',
    displayOrder: 2,
  },
  {
    categoryCode: 'workplace',
    title: 'Lunch Invitation',
    description: 'Invite a colleague to lunch in a friendly way',
    difficulty: 'EASY',
    objectiveCode: 'build_rapport',
    displayOrder: 1,
  },
  {
    categoryCode: 'workplace',
    title: 'Professional Boundary',
    description: 'Navigate a personal topic while maintaining professionalism',
    difficulty: 'HARD',
    objectiveCode: 'build_rapport',
    displayOrder: 2,
  },
  {
    categoryCode: 'long_term',
    title: 'Conflict Resolution',
    description: 'Address a disagreement constructively',
    difficulty: 'HARD',
    objectiveCode: 'build_rapport',
    displayOrder: 1,
  },
];

export const SEED_CATEGORY_DEFAULTS = [
  {
    categoryCode: 'first_dates',
    defaultPersonaCode: 'casual_alex',
    defaultLocationCode: 'coffee_shop',
    defaultDifficultyCode: 'EASY',
    defaultObjectiveCode: 'build_rapport',
  },
  {
    categoryCode: 'workplace',
    defaultPersonaCode: 'confident_taylor',
    defaultLocationCode: null,
    defaultDifficultyCode: 'MEDIUM',
    defaultObjectiveCode: 'build_rapport',
  },
  {
    categoryCode: 'long_term',
    defaultPersonaCode: 'shy_jordan',
    defaultLocationCode: null,
    defaultDifficultyCode: 'HARD',
    defaultObjectiveCode: 'build_rapport',
  },
];

export const SEED_RULESETS = [
  {
    code: 'default_v1',
    name: 'Default Ruleset V1',
    rulesJson: JSON.stringify({
      checks: [
        { id: 'c1', title: 'Clear Communication', weight: 1 },
        { id: 'c2', title: 'Emotional Awareness', weight: 1 },
        { id: 'c3', title: 'Engagement', weight: 1 },
        { id: 'c4', title: 'Appropriateness', weight: 1 },
        { id: 'c5', title: 'Goal Alignment', weight: 1 },
      ],
      endRewards: { xp: 10, coins: 5 },
      caps: { maxXp: 100, maxCoins: 50 },
    }),
  },
];
