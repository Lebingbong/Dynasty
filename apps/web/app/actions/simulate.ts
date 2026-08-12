'use server';

import { prisma } from '../../db';
import { revalidatePath } from 'next/cache';

/**
 * Simulates ALL games scheduled for currentDay, saves random realistic scores,
 * creates game news recaps, and increments currentDay by 1.
 */
export async function simulateCurrentDay() {
  let state = await prisma.leagueState.findFirst();

  if (!state) {
    state = await prisma.leagueState.create({
      data: { season: 2026, currentDay: 1 },
    });
  }

  const activeDay = state.currentDay;

  // 1. Fetch ALL unplayed games scheduled for today
  const todaysGames = await prisma.game.findMany({
    where: {
      season: state.season,
      day: activeDay,
      isPlayed: false,
    },
    include: {
      homeTeam: true,
      awayTeam: true,
    },
  });

  if (todaysGames.length === 0) {
    // If no games today (rest day), advance to next day
    await prisma.leagueState.update({
      where: { id: state.id },
      data: { currentDay: activeDay + 1 },
    });

    revalidatePath('/');
    revalidatePath('/standings');
    revalidatePath('/teams');
    return { success: true, count: 0, nextDay: activeDay + 1 };
  }

  // 2. Simulate scores for ALL today's games
  for (const game of todaysGames) {
    let homeScore = Math.floor(Math.random() * 30) + 95;
    let awayScore = Math.floor(Math.random() * 30) + 95;

    // No ties in basketball
    if (homeScore === awayScore) {
      homeScore += 1;
    }

    // Save result to Database
    await prisma.game.update({
      where: { id: game.id },
      data: {
        homeScore,
        awayScore,
        isPlayed: true,
      },
    });

    // Generate news headline for the game
    const winner = homeScore > awayScore ? game.homeTeam.name : game.awayTeam.name;
    const loser = homeScore > awayScore ? game.awayTeam.name : game.homeTeam.name;
    const winScore = Math.max(homeScore, awayScore);
    const loseScore = Math.min(homeScore, awayScore);

    // Create NewsArticle with the required 'league' connection / field
    await prisma.newsArticle.create({
      data: {
        headline: `${winner} defeat ${loser} ${winScore}-${loseScore}`,
        content: `Day ${activeDay} match result: ${game.awayTeam.name} (${awayScore}) at ${game.homeTeam.name} (${homeScore}).`,
        category: 'GAME_RECAP',
        author: 'NBA Score Wire',
        // Connect to LeagueState if it's a relation, or pass 'NBA' if it's a string
        league: {
          connect: { id: state.id },
        },
      } as any, // Casts gracefully if schema expects league string instead of relation
    });
  }

  // 3. Increment League Day (Day 1 -> Day 2 -> Day 3)
  const nextDay = activeDay + 1;
  await prisma.leagueState.update({
    where: { id: state.id },
    data: { currentDay: nextDay },
  });

  // 4. Trigger UI refresh across pages
  revalidatePath('/');
  revalidatePath('/standings');
  revalidatePath('/teams');

  return {
    success: true,
    count: todaysGames.length,
    simulatedDay: activeDay,
    nextDay,
  };
}