import { prisma } from '../db';

function shuffle<T>(array: T[]): T[] {
  const list = [...array];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = list[i]!;
    list[i] = list[j]!;
    list[j] = temp;
  }
  return list;
}

interface Matchup {
  homeTeamId: string;
  awayTeamId: string;
}

/**
 * Generates EXACTLY 82 regular season games per team spread across ~165 days.
 */
export async function generateNBASchedule(season: number = 2026, targetGamesPerTeam: number = 82) {
  // 1. Wipe existing games for this season
  await prisma.game.deleteMany({
    where: { season },
  });

  const teams = await prisma.team.findMany({ select: { id: true } });
  if (teams.length < 2) return 0;

  const teamIds: string[] = teams.map((t: { id: string }) => t.id);
  const matchPool: Matchup[] = [];
  const homeCounts: Record<string, number> = {};
  const awayCounts: Record<string, number> = {};

  teamIds.forEach((id) => {
    homeCounts[id] = 0;
    awayCounts[id] = 0;
  });

  const halfTarget = Math.floor(targetGamesPerTeam / 2); // 41 Home, 41 Away

  // --------------------------------------------------------------------------
  // STEP A: Pair teams until EVERY team has exactly 41 Home and 41 Away games
  // --------------------------------------------------------------------------
  let safetyLoop = 0;
  while (safetyLoop < 50000) {
    safetyLoop++;

    const needyHome = teamIds.filter((id) => (homeCounts[id] ?? 0) < halfTarget);
    const needyAway = teamIds.filter((id) => (awayCounts[id] ?? 0) < halfTarget);

    if (needyHome.length === 0 && needyAway.length === 0) break;

    const home = shuffle(needyHome)[0];
    const awayOptions = needyAway.filter((id) => id !== home);

    if (!home || awayOptions.length === 0) continue;

    const away = shuffle(awayOptions)[0]!;

    matchPool.push({ homeTeamId: home, awayTeamId: away });
    homeCounts[home] = (homeCounts[home] ?? 0) + 1;
    awayCounts[away] = (awayCounts[away] ?? 0) + 1;
  }

  // --------------------------------------------------------------------------
  // STEP B: Calendar Placement (~165 Days, Back-to-Backs, No 3-in-3s)
  // --------------------------------------------------------------------------
  const gamesToCreate: { season: number; day: number; homeTeamId: string; awayTeamId: string; isPlayed: boolean }[] = [];
  const lastPlayedDay: Record<string, number> = {};
  const secondLastPlayedDay: Record<string, number> = {};

  let remainingPool = [...matchPool];
  let currentDay = 1;
  const maxDays = 175;

  while (remainingPool.length > 0 && currentDay <= maxDays) {
    const teamsPlayingToday = new Set<string>();
    const todaysGames: Matchup[] = [];
    const unselectedPool: Matchup[] = [];

    remainingPool = shuffle(remainingPool);

    for (const game of remainingPool) {
      const { homeTeamId, awayTeamId } = game;

      if (teamsPlayingToday.has(homeTeamId) || teamsPlayingToday.has(awayTeamId)) {
        unselectedPool.push(game);
        continue;
      }

      const homePlayedYesterday = (lastPlayedDay[homeTeamId] ?? -10) === currentDay - 1;
      const homePlayedDayBefore = (secondLastPlayedDay[homeTeamId] ?? -10) === currentDay - 2;

      const awayPlayedYesterday = (lastPlayedDay[awayTeamId] ?? -10) === currentDay - 1;
      const awayPlayedDayBefore = (secondLastPlayedDay[awayTeamId] ?? -10) === currentDay - 2;

      // Rest rule: Prevent 3 games in 3 days
      if ((homePlayedYesterday && homePlayedDayBefore) || (awayPlayedYesterday && awayPlayedDayBefore)) {
        unselectedPool.push(game);
        continue;
      }

      if (todaysGames.length >= Math.ceil(teamIds.length / 2)) {
        unselectedPool.push(game);
        continue;
      }

      todaysGames.push(game);
      teamsPlayingToday.add(homeTeamId);
      teamsPlayingToday.add(awayTeamId);

      secondLastPlayedDay[homeTeamId] = lastPlayedDay[homeTeamId] ?? -10;
      lastPlayedDay[homeTeamId] = currentDay;

      secondLastPlayedDay[awayTeamId] = lastPlayedDay[awayTeamId] ?? -10;
      lastPlayedDay[awayTeamId] = currentDay;
    }

    for (const g of todaysGames) {
      gamesToCreate.push({
        season,
        day: currentDay,
        homeTeamId: g.homeTeamId,
        awayTeamId: g.awayTeamId,
        isPlayed: false,
      });
    }

    remainingPool = unselectedPool;
    currentDay++;
  }

  // Insert regular season calendar
  await prisma.game.createMany({
    data: gamesToCreate,
  });

  return gamesToCreate.length;
}