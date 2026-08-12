'use server';

import { prisma } from '../../db';
import { generateNBASchedule } from '../../lib/schedule';
import { revalidatePath } from 'next/cache';

/**
 * Resets the league explicitly back to Season 2026, Day 1,
 * clears all existing games, and regenerates an 82-game schedule.
 */
export async function resetSeasonTo2026() {
  let state = await prisma.leagueState.findFirst();

  if (!state) {
    state = await prisma.leagueState.create({
      data: { season: 2026, currentDay: 1 },
    });
  } else {
    state = await prisma.leagueState.update({
      where: { id: state.id },
      data: {
        season: 2026,
        currentDay: 1,
      },
    });
  }

  // Clear existing games & news recaps
  await prisma.game.deleteMany({});
  await prisma.newsArticle.deleteMany({});

  // Generate fresh 82-game schedule for 2026
  const totalGames = await generateNBASchedule(2026, 82);

  revalidatePath('/');
  revalidatePath('/standings');
  revalidatePath('/teams');

  return {
    success: true,
    season: 2026,
    totalGames,
  };
}

/**
 * Advances the league to the next season, resets currentDay to 1,
 * and generates an 82-game schedule for the new year.
 */
export async function advanceToNextSeason() {
  let state = await prisma.leagueState.findFirst();

  if (!state) {
    state = await prisma.leagueState.create({
      data: { season: 2026, currentDay: 1 },
    });
  }

  const nextSeason = state.season + 1;

  await prisma.leagueState.update({
    where: { id: state.id },
    data: {
      season: nextSeason,
      currentDay: 1,
    },
  });

  await prisma.game.deleteMany({
    where: { season: nextSeason },
  });

  const totalGames = await generateNBASchedule(nextSeason, 82);

  revalidatePath('/');
  revalidatePath('/standings');
  revalidatePath('/teams');

  return {
    success: true,
    season: nextSeason,
    totalGames,
  };
}