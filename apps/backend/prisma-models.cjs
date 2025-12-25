const { PrismaClient } = require('@prisma/client');

(async () => {
  const p = new PrismaClient();
  try {
    const models = Object.keys(p)
      .filter(k => k[0] !== '$' && typeof p[k] === 'object')
      .sort();
    console.log(models);
  } finally {
    await p.$disconnect();
  }
})();
