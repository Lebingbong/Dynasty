module.exports = {
  schema: "prisma/schema.prisma",
  datasource: {
    url: "postgresql://postgres:DModifier040804@localhost:5432/hoops_gm?schema=public",
  },
  migrations: {
    seed: "node prisma/seed.js",
  },
};