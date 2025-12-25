import { PrismaClient } from '@prisma/client';
import {
  SEED_CATEGORIES,
  SEED_PERSONAS,
  SEED_LOCATIONS,
  SEED_OBJECTIVES,
  SEED_AI_STYLES,
  SEED_MISSIONS,
  SEED_CATEGORY_DEFAULTS,
  SEED_RULESETS,
} from './meta-seed-data';

/**
 * SocialGym V15 - Chunk 06
 * Seed script for content meta data
 * Run: pnpm --filter @socialgym/backend seed:meta
 */

const prisma = new PrismaClient();

async function seedMeta() {
  console.log('🌱 Seeding meta data...');

  // 1. Seed categories
  console.log('  └─ Seeding categories...');
  for (const cat of SEED_CATEGORIES) {
    await prisma.category.upsert({
      where: { code: cat.code },
      update: cat,
      create: cat,
    });
  }

  // 2. Seed personas
  console.log('  └─ Seeding personas...');
  for (const persona of SEED_PERSONAS) {
    await prisma.persona.upsert({
      where: { code: persona.code },
      update: persona,
      create: persona,
    });
  }

  // 3. Seed locations
  console.log('  └─ Seeding locations...');
  for (const loc of SEED_LOCATIONS) {
    await prisma.location.upsert({
      where: { code: loc.code },
      update: loc,
      create: loc,
    });
  }

  // 4. Seed objectives
  console.log('  └─ Seeding objectives...');
  for (const obj of SEED_OBJECTIVES) {
    await prisma.objective.upsert({
      where: { code: obj.code },
      update: obj,
      create: obj,
    });
  }

  // 5. Seed AI styles
  console.log('  └─ Seeding AI styles...');
  for (const style of SEED_AI_STYLES) {
    await prisma.aiStyle.upsert({
      where: { code: style.code },
      update: style,
      create: style,
    });
  }

  // 6. Seed missions
  console.log('  └─ Seeding missions...');
  for (const mission of SEED_MISSIONS) {
    await prisma.missionTemplate.create({
      data: mission,
    });
  }

  // 7. Seed category defaults
  console.log('  └─ Seeding category defaults...');
  for (const def of SEED_CATEGORY_DEFAULTS) {
    await prisma.categoryDefault.upsert({
      where: { categoryCode: def.categoryCode },
      update: def,
      create: def,
    });
  }

  // 8. Seed rulesets
  console.log('  └─ Seeding rulesets...');
  for (const ruleset of SEED_RULESETS) {
    await prisma.ruleset.upsert({
      where: { code: ruleset.code },
      update: ruleset,
      create: ruleset,
    });
  }

  // 9. Initialize meta state
  console.log('  └─ Initializing meta state...');
  await prisma.adminMetaState.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      metaRevision: BigInt(1),
    },
  });

  console.log('✅ Meta data seeded successfully!');
}

seedMeta()
  .catch((e) => {
    console.error('❌ Error seeding meta data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
