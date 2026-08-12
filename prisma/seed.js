const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

// 1. Initialize Postgres connection pool & Prisma 7 Adapter
const connectionString = 'postgresql://postgres:DModifier040804@localhost:5432/hoops_gm?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// All 30 Official NBA Teams
const nbaTeams = [
  { city: 'Atlanta', name: 'Hawks', abbreviation: 'ATL', marketSize: 65, fanPrestige: 60 },
  { city: 'Boston', name: 'Celtics', abbreviation: 'BOS', marketSize: 85, fanPrestige: 95 },
  { city: 'Brooklyn', name: 'Nets', abbreviation: 'BKN', marketSize: 90, fanPrestige: 55 },
  { city: 'Charlotte', name: 'Hornets', abbreviation: 'CHA', marketSize: 45, fanPrestige: 40 },
  { city: 'Chicago', name: 'Bulls', abbreviation: 'CHI', marketSize: 88, fanPrestige: 75 },
  { city: 'Cleveland', name: 'Cavaliers', abbreviation: 'CLE', marketSize: 50, fanPrestige: 70 },
  { city: 'Dallas', name: 'Mavericks', abbreviation: 'DAL', marketSize: 75, fanPrestige: 80 },
  { city: 'Denver', name: 'Nuggets', abbreviation: 'DEN', marketSize: 65, fanPrestige: 85 },
  { city: 'Detroit', name: 'Pistons', abbreviation: 'DET', marketSize: 55, fanPrestige: 50 },
  { city: 'Golden State', name: 'Warriors', abbreviation: 'GSW', marketSize: 92, fanPrestige: 92 },
  { city: 'Houston', name: 'Rockets', abbreviation: 'HOU', marketSize: 75, fanPrestige: 65 },
  { city: 'Indiana', name: 'Pacers', abbreviation: 'IND', marketSize: 50, fanPrestige: 70 },
  { city: 'LA', name: 'Clippers', abbreviation: 'LAC', marketSize: 90, fanPrestige: 65 },
  { city: 'Los Angeles', name: 'Lakers', abbreviation: 'LAL', marketSize: 98, fanPrestige: 98 },
  { city: 'Memphis', name: 'Grizzlies', abbreviation: 'MEM', marketSize: 40, fanPrestige: 60 },
  { city: 'Miami', name: 'Heat', abbreviation: 'MIA', marketSize: 82, fanPrestige: 88 },
  { city: 'Milwaukee', name: 'Bucks', abbreviation: 'MIL', marketSize: 55, fanPrestige: 85 },
  { city: 'Minnesota', name: 'Timberwolves', abbreviation: 'MIN', marketSize: 58, fanPrestige: 75 },
  { city: 'New Orleans', name: 'Pelicans', abbreviation: 'NOP', marketSize: 45, fanPrestige: 55 },
  { city: 'New York', name: 'Knicks', abbreviation: 'NYK', marketSize: 99, fanPrestige: 90 },
  { city: 'Oklahoma City', name: 'Thunder', abbreviation: 'OKC', marketSize: 42, fanPrestige: 88 },
  { city: 'Orlando', name: 'Magic', abbreviation: 'ORL', marketSize: 60, fanPrestige: 65 },
  { city: 'Philadelphia', name: '76ers', abbreviation: 'PHI', marketSize: 80, fanPrestige: 80 },
  { city: 'Phoenix', name: 'Suns', abbreviation: 'PHX', marketSize: 70, fanPrestige: 75 },
  { city: 'Portland', name: 'Trail Blazers', abbreviation: 'POR', marketSize: 55, fanPrestige: 60 },
  { city: 'Sacramento', name: 'Kings', abbreviation: 'SAC', marketSize: 50, fanPrestige: 65 },
  { city: 'San Antonio', name: 'Spurs', abbreviation: 'SAS', marketSize: 55, fanPrestige: 85 },
  { city: 'Toronto', name: 'Raptors', abbreviation: 'TOR', marketSize: 85, fanPrestige: 70 },
  { city: 'Utah', name: 'Jazz', abbreviation: 'UTA', marketSize: 45, fanPrestige: 60 },
  { city: 'Washington', name: 'Wizards', abbreviation: 'WAS', marketSize: 65, fanPrestige: 40 }
];

const sampleFirstNames = ['Marcus', 'Darius', 'Jalen', 'Devin', 'Tyrese', 'Zion', 'Chet', 'Paolo', 'Evan', 'Cam', 'Shaai', 'Keegan'];
const sampleLastNames = ['Johnson', 'Smith', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Taylor', 'Anderson', 'Thomas', 'Jackson'];

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generates 5 starting players for a team
function generateRoster() {
  const players = [];
  for (let i = 0; i < 5; i++) {
    const fn = sampleFirstNames[getRandomInt(0, sampleFirstNames.length - 1)];
    const ln = sampleLastNames[getRandomInt(0, sampleLastNames.length - 1)];
    players.push({
      firstName: fn,
      lastName: ln,
      overall: getRandomInt(72, 92),
      potential: getRandomInt(78, 96),
      morale: 80
    });
  }
  return players;
}

async function main() {
  console.log('🌱 Starting full database seed...');

  // Wipe previous data
  await prisma.newsArticle.deleteMany({});
  await prisma.player.deleteMany({});
  await prisma.team.deleteMany({});
  await prisma.league.deleteMany({});

  // Create League
  const league = await prisma.league.create({
    data: {
      name: 'National Basketball Association',
      currentYear: 2026,
      isOnline: false,
    },
  });

  console.log(`✅ Created League: ${league.name}`);

  // Create all 30 NBA teams + rosters
  for (const team of nbaTeams) {
    await prisma.team.create({
      data: {
        ...team,
        leagueId: league.id,
        players: {
          create: generateRoster()
        }
      }
    });
    console.log(`  🏀 Created ${team.city} ${team.name} (${team.abbreviation})`);
  }

  // Create Welcome News Article
  await prisma.newsArticle.create({
    data: {
      leagueId: league.id,
      category: 'FREE_AGENCY',
      headline: '2026 NBA Season Ready to Launch!',
      content: 'All 30 franchises have finalized their starting rosters for opening day.',
      author: 'Hoops GM Network',
    },
  });

  console.log('🎉 Successfully seeded all 30 NBA teams and players!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });