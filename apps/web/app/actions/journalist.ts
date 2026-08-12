'use server';

import { prisma } from '@/db';
import { revalidatePath } from 'next/cache';
import { ArticleCategory, NewsSeverity } from '@prisma/client';

export interface JournalistInput {
  format: 'ARTICLE' | 'TWEET';
  headline: string;
  subheadline?: string;
  content: string;
  author: string;
  authorHandle: string;
  authorAvatar: string;
  category: ArticleCategory;
  severity: NewsSeverity;
  publishDate: string;
}

export async function createJournalistContent(input: JournalistInput) {
  try {
    const leagueState = await prisma.leagueState.findFirst();
    const activeLeague = await prisma.league.findFirst();

    const currentSeason = leagueState?.season ?? 2026;
    const currentDay = leagueState?.currentDay ?? 1;

    // Grab existing league ID or fallback to empty string to satisfy non-null constraint
    const leagueId = activeLeague?.id;

    if (!leagueId) {
      return { success: false, error: 'No active league found in database.' };
    }

    await prisma.newsArticle.create({
      data: {
        leagueId: leagueId,
        format: input.format as any,
        headline: input.headline,
        subheadline: input.subheadline || '',
        content: input.content,
        author: input.author,
        authorHandle: input.authorHandle.startsWith('@') ? input.authorHandle : `@${input.authorHandle}`,
        authorAvatar: input.authorAvatar,
        category: input.category,
        severity: input.severity,
        publishDate: new Date(input.publishDate),
        season: currentSeason,
        day: currentDay,
        score: input.severity === 'BREAKING' ? 100 : input.severity === 'HISTORIC' ? 150 : 50,
      },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Error creating news item:', error);
    return { success: false, error: error?.message || 'Failed to create item' };
  }
}