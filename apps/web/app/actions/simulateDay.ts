'use server';

import { prisma } from '../../db';
import { Player, ArticleCategory } from '@prisma/client';
import { revalidatePath } from 'next/cache';

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function simulateDayAction() {
  // 1. Get the main league
  const league = await prisma.league.findFirst();
  if (!league) return { success: false, error: 'No league found.' };

  // 2. Fetch all teams with their players to calculate team strength
  const teams = await prisma.team.findMany({
    include: { players: true },
  });

  if (teams.length < 2) return { success: false, error: 'Not enough teams to simulate.' };

  // 3. Shuffle teams and pick 2 teams for today's matchup
  const shuffled = [...teams].sort(() => 0.5 - Math.random());
  const teamA = shuffled[0];
  const teamB = shuffled[1];

  // TypeScript Guard: Guarantees teamA and teamB exist before doing calculations
  if (!teamA || !teamB) {
    return { success: false, error: 'Failed to select matchup teams.' };
  }

  // Calculate average team rating
  const avgA = teamA.players.reduce((acc: number, p: Player) => acc + p.overall, 0) / (teamA.players.length || 1);
  const avgB = teamB.players.reduce((acc: number, p: Player) => acc + p.overall, 0) / (teamB.players.length || 1);

  // Generate game score (weighted slightly by team rating)
  const scoreA = Math.round(getRandomInt(90, 115) + (avgA - 80));
  const scoreB = Math.round(getRandomInt(90, 115) + (avgB - 80));

  // Determine winner and loser
  const winner = scoreA > scoreB ? teamA : teamB;
  const loser = scoreA > scoreB ? teamB : teamA;
  const winningScore = Math.max(scoreA, scoreB);
  const losingScore = Math.min(scoreA, scoreB);

  // 4. Create a League News Headline about the game
  await prisma.newsArticle.create({
    data: {
      leagueId: league.id,
      category: 'FREE_AGENCY' as ArticleCategory, // Uses valid ArticleCategory enum type
      headline: `${winner.name} defeat ${loser.name} ${winningScore}-${losingScore}!`,
      content: `The ${winner.city} ${winner.name} pulled out a victory against the ${loser.name} in tonight's marquee matchup.`,
      author: 'Hoops GM Newsroom',
    },
  });

  // 5. Refresh the page data automatically
  revalidatePath('/');
  return { success: true, message: `Simulated: ${winner.name} ${winningScore}, ${loser.name} ${losingScore}` };
}