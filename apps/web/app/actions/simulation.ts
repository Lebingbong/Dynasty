'use server';

import { prisma } from '../../db';
import { revalidatePath } from 'next/cache';
import { generateGameNews } from '@/lib/newsEngine';

export interface GameItem {
  id: number | string;
  homeTeam: string;
  homeTeamId: string;
  homeRecord: string;
  homeScore: number | null;
  awayTeam: string;
  awayTeamId: string;
  awayRecord: string;
  awayScore: number | null;
  isPlayed: boolean;
  time: string;
}

export interface PlayerStat {
  name: string;
  pos: string;
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  fg: string;
}

export interface TeamBoxStats {
  fgPct: string;
  threePct: string;
  ftPct: string;
  rebounds: number;
  assists: number;
  turnovers: number;
  steals: number;
  blocks: number;
}

export interface GameDetails {
  game: GameItem;
  quarters?: {
    away: number[];
    home: number[];
    labels: string[];
  };
  awayTeamStats?: TeamBoxStats;
  homeTeamStats?: TeamBoxStats;
  awayPlayers?: PlayerStat[];
  homePlayers?: PlayerStat[];
  matchupStarPlayers?: {
    awayStar: { name: string; pos: string; ppg: string; rpg: string; apg: string };
    homeStar: { name: string; pos: string; ppg: string; rpg: string; apg: string };
  };
}

export async function simulateCurrentDay() {
  const leagueState = await prisma.leagueState.findFirst();
  if (!leagueState) return { success: false, error: 'No league state found' };

  const currentSeason = leagueState.season;
  const currentDay = leagueState.currentDay;

  // Include relations so game.homeTeam and game.awayTeam are defined
  const unplayedGames = await prisma.game.findMany({
    where: { season: currentSeason, day: currentDay, isPlayed: false },
    include: {
      homeTeam: true,
      awayTeam: true,
    },
  });

  for (const game of unplayedGames) {
    let homeScore = Math.floor(Math.random() * 35) + 95;
    let awayScore = Math.floor(Math.random() * 35) + 95;

    if (homeScore === awayScore) homeScore += 2;

    // 1. Update Game
    await prisma.game.update({
      where: { id: game.id },
      data: { homeScore, awayScore, isPlayed: true },
    });

    // 2. Generate News Context
    const news = generateGameNews({
      id: game.id,
      season: currentSeason,
      day: currentDay,
      homeTeam: game.homeTeam.name,
      homeTeamId: game.homeTeamId,
      homeScore,
      homeWins: 10,
      homeLosses: 5,
      awayTeam: game.awayTeam.name,
      awayTeamId: game.awayTeamId,
      awayScore,
      awayWins: 4,
      awayLosses: 11,
      topScorer: Math.random() > 0.7 ? { name: 'J. Smith', team: game.homeTeam.name, points: 42 } : undefined,
    });

    // 3. Save News Article to DB (Using newsArticle to match Prisma model)
    await prisma.newsArticle.create({
      data: {
        leagueId: game.homeTeam.leagueId,
        season: currentSeason,
        day: currentDay,
        headline: news.headline,
        subheadline: news.subheadline,
        content: news.summary,
        severity: news.severity,
        category: news.category,
        tags: news.tags,
        score: news.score,
        gameId: Number(game.id),
        taggedTeams: {
          connect: [{ id: game.homeTeamId }, { id: game.awayTeamId }],
        },
      },
    });
  }

  // 4. Advance League State Day
  await prisma.leagueState.update({
    where: { id: leagueState.id },
    data: { currentDay: currentDay + 1 },
  });

  revalidatePath('/');
  revalidatePath('/standings');
  revalidatePath('/teams');
  revalidatePath('/news');

  return { success: true, gamesSimulated: unplayedGames.length };
}

export async function getTickerData(selectedDay: number): Promise<{ currentDay: number; games: GameItem[] }> {
  const leagueState = await prisma.leagueState.findFirst();
  const season = leagueState?.season ?? 2026;
  const currentDay = leagueState?.currentDay ?? 1;

  const games = await prisma.game.findMany({
    where: { season, day: selectedDay },
    include: { homeTeam: true, awayTeam: true },
    orderBy: { id: 'asc' },
  });

  const teams = await prisma.team.findMany({
    include: {
      homeGames: { where: { season, isPlayed: true } },
      awayGames: { where: { season, isPlayed: true } },
    },
  });

  const recordsMap: Record<string, { wins: number; losses: number }> = {};
  teams.forEach((t) => {
    let w = 0, l = 0;
    t.homeGames.forEach((g) => { ((g.homeScore ?? 0) > (g.awayScore ?? 0)) ? w++ : l++; });
    t.awayGames.forEach((g) => { ((g.awayScore ?? 0) > (g.homeScore ?? 0)) ? w++ : l++; });
    recordsMap[t.id] = { wins: w, losses: l };
  });

  const gameTimes = ['7:00 PM ET', '7:30 PM ET', '8:00 PM ET', '8:30 PM ET', '9:00 PM ET', '10:30 PM ET'];

  return {
    currentDay,
    games: games.map((g, idx) => ({
      id: g.id,
      homeTeam: g.homeTeam.abbreviation || g.homeTeam.name.slice(0, 3).toUpperCase(),
      homeTeamId: g.homeTeamId,
      homeRecord: `(${recordsMap[g.homeTeamId]?.wins ?? 0}-${recordsMap[g.homeTeamId]?.losses ?? 0})`,
      homeScore: g.homeScore,
      awayTeam: g.awayTeam.abbreviation || g.awayTeam.name.slice(0, 3).toUpperCase(),
      awayTeamId: g.awayTeamId,
      awayRecord: `(${recordsMap[g.awayTeamId]?.wins ?? 0}-${recordsMap[g.awayTeamId]?.losses ?? 0})`,
      awayScore: g.awayScore,
      isPlayed: g.isPlayed,
      time: gameTimes[idx % gameTimes.length] ?? '7:00 PM ET',
    })),
  };
}

/**
 * Fetches or calculates complete Game Box Score / Matchup details.
 */
export async function getGameDetails(gameItem: GameItem): Promise<GameDetails> {
  if (!gameItem.isPlayed) {
    const awayDbPlayers = await prisma.player.findMany({ where: { teamId: gameItem.awayTeamId }, take: 1 });
    const homeDbPlayers = await prisma.player.findMany({ where: { teamId: gameItem.homeTeamId }, take: 1 });

    const awayStar = awayDbPlayers[0];
    const homeStar = homeDbPlayers[0];

    return {
      game: gameItem,
      matchupStarPlayers: {
        awayStar: {
          name: awayStar ? `${awayStar.firstName} ${awayStar.lastName}` : `${gameItem.awayTeam} Star Guard`,
          pos: (awayStar as Record<string, unknown>)?.position as string ?? (awayStar as Record<string, unknown>)?.pos as string ?? 'PG',
          ppg: '26.4',
          rpg: '5.2',
          apg: '8.1',
        },
        homeStar: {
          name: homeStar ? `${homeStar.firstName} ${homeStar.lastName}` : `${gameItem.homeTeam} Franchise Center`,
          pos: (homeStar as Record<string, unknown>)?.position as string ?? (homeStar as Record<string, unknown>)?.pos as string ?? 'C',
          ppg: '28.1',
          rpg: '11.8',
          apg: '3.9',
        },
      },
    };
  }

  const homeTotal = gameItem.homeScore ?? 100;
  const awayTotal = gameItem.awayScore ?? 100;
  const gameSeed = Number(gameItem.id) || 101;

  const needsOT = (homeTotal > 122 && awayTotal > 120) || gameSeed % 7 === 0;
  const numQuarters = needsOT ? 5 : 4;
  const labels = needsOT ? ['Q1', 'Q2', 'Q3', 'Q4', 'OT'] : ['Q1', 'Q2', 'Q3', 'Q4'];

  const distributeScore = (total: number, count: number) => {
    let remaining = total;
    const result: number[] = [];
    for (let i = 0; i < count - 1; i++) {
      const avg = remaining / (count - i);
      const val = Math.floor(avg + (Math.sin(gameSeed + i) * 5));
      result.push(val);
      remaining -= val;
    }
    result.push(remaining);
    return result;
  };

  const awayQuarters = distributeScore(awayTotal, numQuarters);
  const homeQuarters = distributeScore(homeTotal, numQuarters);

  const fetchRoster = async (teamId: string, teamAbbr: string, teamScore: number) => {
    const dbPlayers = await prisma.player.findMany({ where: { teamId }, take: 7 });
    const fallbackNames = ['J. Smith', 'M. Johnson', 'D. Carter', 'A. Williams', 'T. Young', 'K. Thompson', 'C. Paul'];

    let allocatedPts = 0;
    return Array.from({ length: 7 }).map((_, i) => {
      const p = dbPlayers[i];
      const isLast = i === 6;

      let pts = isLast
        ? Math.max(0, teamScore - allocatedPts)
        : Math.floor((teamScore - allocatedPts) * (0.35 - i * 0.04));
      
      allocatedPts += pts;
      const fgm = Math.max(1, Math.floor(pts / 2.2));
      const fga = fgm + Math.floor(Math.random() * 5) + 2;

      const positionFallback = i === 0 ? 'PG' : i === 1 ? 'SG' : i === 2 ? 'SF' : i === 3 ? 'PF' : 'C';

      return {
        name: p ? `${p.firstName} ${p.lastName}` : `${teamAbbr} ${fallbackNames[i]}`,
        pos: (p as Record<string, unknown>)?.position as string ?? (p as Record<string, unknown>)?.pos as string ?? positionFallback,
        pts,
        reb: Math.floor(Math.random() * 8) + (i >= 3 ? 4 : 1),
        ast: Math.floor(Math.random() * 7) + (i <= 1 ? 4 : 0),
        stl: Math.floor(Math.random() * 3),
        blk: Math.floor(Math.random() * 3),
        fg: `${fgm}-${fga}`,
      };
    });
  };

  const awayPlayers = await fetchRoster(gameItem.awayTeamId, gameItem.awayTeam, awayTotal);
  const homePlayers = await fetchRoster(gameItem.homeTeamId, gameItem.homeTeam, homeTotal);

  return {
    game: gameItem,
    quarters: {
      away: awayQuarters,
      home: homeQuarters,
      labels,
    },
    awayTeamStats: {
      fgPct: '48.2%',
      threePct: '37.5%',
      ftPct: '82.1%',
      rebounds: awayPlayers.reduce((acc, p) => acc + p.reb, 0),
      assists: awayPlayers.reduce((acc, p) => acc + p.ast, 0),
      turnovers: 12,
      steals: awayPlayers.reduce((acc, p) => acc + p.stl, 0),
      blocks: awayPlayers.reduce((acc, p) => acc + p.blk, 0),
    },
    homeTeamStats: {
      fgPct: '51.0%',
      threePct: '41.2%',
      ftPct: '85.0%',
      rebounds: homePlayers.reduce((acc, p) => acc + p.reb, 0),
      assists: homePlayers.reduce((acc, p) => acc + p.ast, 0),
      turnovers: 10,
      steals: homePlayers.reduce((acc, p) => acc + p.stl, 0),
      blocks: homePlayers.reduce((acc, p) => acc + p.blk, 0),
    },
    awayPlayers,
    homePlayers,
  };
}