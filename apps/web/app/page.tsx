import { prisma } from '../db';
import { generateNBASchedule } from '../lib/schedule';
import { NbaHubClient } from '../components/NbaHubClient';

export const dynamic = 'force-dynamic';

async function getOrInitLeague() {
  let state = await prisma.leagueState.findFirst();

  if (!state) {
    state = await prisma.leagueState.create({
      data: { season: 2026, currentDay: 1 },
    });
  }

  const gameCount = await prisma.game.count({
    where: { season: state.season },
  });

  if (gameCount === 0) {
    await generateNBASchedule(state.season, 82);
  }

  return state;
}

export default async function NbaComHubPage() {
  const leagueState = await getOrInitLeague();

  const news = await prisma.newsArticle.findMany({
    take: 15,
    orderBy: { id: 'desc' },
  });

  return <NbaHubClient leagueState={leagueState} news={news as any[]} />;
}