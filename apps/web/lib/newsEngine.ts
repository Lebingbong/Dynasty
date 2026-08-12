import { ArticleCategory, NewsSeverity } from '@prisma/client';

export interface GameContext {
  id: number | string;
  season: number;
  day: number;
  homeTeam: string;
  homeTeamId: string;
  homeScore: number;
  homeWins: number;
  homeLosses: number;
  awayTeam: string;
  awayTeamId: string;
  awayScore: number;
  awayWins: number;
  awayLosses: number;
  isOvertime?: boolean;
  otPeriods?: number;
  comebackDeficit?: number; // e.g. 18 points
  topScorer?: { name: string; team: string; points: number };
  winningStreak?: number;
}

export interface NewsOutput {
  headline: string;
  subheadline: string;
  summary: string;
  severity: NewsSeverity;
  category: ArticleCategory;
  tags: string[];
  score: number;
}

// Headline Template Libraries across different journalistic tones
const TEMPLATES = {
  CLOSE_WIN: [
    "{WINNER} Edge {LOSER} in Late-Game Thriller",
    "One Possession Was All {WINNER} Needed Against {LOSER}",
    "{WINNER} Survive Late Fourth-Quarter Push From {LOSER}",
    "{WINNER} Hold Their Ground in Final Seconds vs {LOSER}"
  ],
  BLOWOUT: [
    "{WINNER} Put on a Clinic in Dominant Win Over {LOSER}",
    "No Contest: {WINNER} Steamroll {LOSER} {WINNER_SCORE}-{LOSER_SCORE}",
    "{WINNER} Run Away With Statement Victory Against {LOSER}",
    "{LOSER} Couldn't Stop {WINNER}'s Offensive Explosion"
  ],
  COMEBACK: [
    "Down {DEFICIT}, Up With the Win: {WINNER} Pull Off Miracle Comeback",
    "{WINNER} Storm Back From {DEFICIT}-Point Deficit to Stun {LOSER}",
    "{WINNER} Snatch Victory From the Jaws of Defeat Against {LOSER}"
  ],
  UPSET: [
    "SHOCKER: {WINNER} Stun {LOSER} in Massive Upset",
    "Underdog Story: {WINNER} Knock Off {LOSER}",
    "Nobody Saw It Coming: {WINNER} Take Down {LOSER}"
  ],
  OVERTIME: [
    "{WINNER} Refuse to Blink, Outlast {LOSER} in Overtime",
    "Extra Basketball Needed as {WINNER} Out-Clutch {LOSER}",
    "{WINNER} Edge {LOSER} in OT Thriller"
  ],
  STAR_PERFORMANCE: [
    "{PLAYER} Explodes for {POINTS} Points in {WINNER} Victory",
    "Unstoppable: {PLAYER} Drops {POINTS} to Carry {WINNER} Past {LOSER}",
    "Dominant Display: {PLAYER}'s {POINTS}-Point Night Powers {WINNER}"
  ],
  STREAK: [
    "{WINNER} Make It {STREAK} Straight Wins With Victory Over {LOSER}",
    "Unstoppable Force: {WINNER} Extend Win Streak to {STREAK}",
    "Is Anyone Going to Stop {WINNER}? Win Streak Reaches {STREAK}"
  ]
};

// Safe helper with fallback to resolve ts(2322) string | undefined error
function getRandomTemplate(list: string[]): string {
  const template = list[Math.floor(Math.random() * list.length)];
  return template ?? "{WINNER} Defeat {LOSER}";
}

export function generateGameNews(game: GameContext): NewsOutput {
  const winner = game.homeScore > game.awayScore ? game.homeTeam : game.awayTeam;
  const loser = game.homeScore > game.awayScore ? game.awayTeam : game.homeTeam;
  const winnerScore = Math.max(game.homeScore, game.awayScore);
  const loserScore = Math.min(game.homeScore, game.awayScore);
  const margin = winnerScore - loserScore;

  const winnerWins = winner === game.homeTeam ? game.homeWins : game.awayWins;
  const loserWins = loser === game.homeTeam ? game.homeWins : game.awayWins;

  const detectedEvents: { type: string; score: number }[] = [];
  const tags: string[] = [];

  // 1. Detect Event Drivers & Weights
  if (game.topScorer && game.topScorer.points >= 40) {
    const pts = game.topScorer.points;
    const weight = pts >= 50 ? 15 : 10;
    detectedEvents.push({ type: 'STAR_PERFORMANCE', score: weight });
    tags.push(`${pts} PTS`);
  }

  if (game.comebackDeficit && game.comebackDeficit >= 15) {
    detectedEvents.push({ type: 'COMEBACK', score: game.comebackDeficit >= 20 ? 14 : 10 });
    tags.push(`${game.comebackDeficit}-PT COMEBACK`);
  }

  if (game.isOvertime) {
    const otCount = game.otPeriods || 1;
    detectedEvents.push({ type: 'OVERTIME', score: 8 + otCount * 2 });
    tags.push(otCount > 1 ? `${otCount}OT` : 'OVERTIME');
  }

  // Upset check
  if (loserWins - winnerWins >= 5) {
    detectedEvents.push({ type: 'UPSET', score: 11 });
    tags.push('UPSET');
  }

  if (game.winningStreak && game.winningStreak >= 5) {
    detectedEvents.push({ type: 'STREAK', score: game.winningStreak >= 8 ? 12 : 7 });
    tags.push(`${game.winningStreak}-GAME STREAK`);
  }

  if (margin <= 3) {
    detectedEvents.push({ type: 'CLOSE_WIN', score: 4 });
    tags.push('CLOSE GAME');
  } else if (margin >= 22) {
    detectedEvents.push({ type: 'BLOWOUT', score: 5 });
    tags.push('BLOWOUT');
  }

  // Fallback if no special events triggered
  if (detectedEvents.length === 0) {
    detectedEvents.push({ type: 'CLOSE_WIN', score: 2 });
  }

  // 2. Sort by highest score
  detectedEvents.sort((a, b) => b.score - a.score);

  // Safe fallback to resolve ts(18048) 'primaryEvent' is possibly 'undefined'
  const primaryEvent = detectedEvents[0] ?? { type: 'CLOSE_WIN', score: 2 };
  const totalScore = detectedEvents.reduce((acc, curr) => acc + curr.score, 0);

  // 3. Formulate Primary Headline & Subheadline
  let headline = "";
  let subheadline = `${winner} defeated ${loser} ${winnerScore}-${loserScore}.`;

  switch (primaryEvent.type) {
    case 'STAR_PERFORMANCE':
      headline = getRandomTemplate(TEMPLATES.STAR_PERFORMANCE)
        .replace('{PLAYER}', game.topScorer?.name || 'Star Player')
        .replace('{POINTS}', String(game.topScorer?.points || 40))
        .replace('{WINNER}', winner)
        .replace('{LOSER}', loser);
      break;

    case 'COMEBACK':
      headline = getRandomTemplate(TEMPLATES.COMEBACK)
        .replace('{DEFICIT}', String(game.comebackDeficit ?? 15))
        .replace('{WINNER}', winner)
        .replace('{LOSER}', loser);
      break;

    case 'OVERTIME':
      headline = getRandomTemplate(TEMPLATES.OVERTIME)
        .replace('{WINNER}', winner)
        .replace('{LOSER}', loser);
      break;

    case 'UPSET':
      headline = getRandomTemplate(TEMPLATES.UPSET)
        .replace('{WINNER}', winner)
        .replace('{LOSER}', loser);
      break;

    case 'STREAK':
      headline = getRandomTemplate(TEMPLATES.STREAK)
        .replace('{WINNER}', winner)
        .replace('{LOSER}', loser)
        .replace('{STREAK}', String(game.winningStreak ?? 5));
      break;

    case 'BLOWOUT':
      headline = getRandomTemplate(TEMPLATES.BLOWOUT)
        .replace('{WINNER}', winner)
        .replace('{LOSER}', loser)
        .replace('{WINNER_SCORE}', String(winnerScore))
        .replace('{LOSER_SCORE}', String(loserScore));
      break;

    default:
      headline = getRandomTemplate(TEMPLATES.CLOSE_WIN)
        .replace('{WINNER}', winner)
        .replace('{LOSER}', loser);
  }

  // Safe check for secondary event to resolve ts(18048) 'secondary' is possibly 'undefined'
  const secondary = detectedEvents[1];
  if (secondary) {
    if (secondary.type === 'COMEBACK') {
      subheadline = `${winner} rallied back from a ${game.comebackDeficit ?? 15}-point deficit to pull off the victory.`;
    } else if (secondary.type === 'OVERTIME') {
      subheadline += ` The thriller required extra time to determine a winner.`;
    }
  }

  // 4. Determine Severity Level matching NewsSeverity Enum
  let severity: NewsSeverity = NewsSeverity.ROUTINE;
  if (totalScore >= 20) severity = NewsSeverity.HISTORIC;
  else if (totalScore >= 14) severity = NewsSeverity.MAJOR;
  else if (totalScore >= 10) severity = NewsSeverity.SIGNIFICANT;
  else if (totalScore >= 6) severity = NewsSeverity.INTERESTING;

  const summary = `${winner} earned a ${winnerScore}-${loserScore} win over ${loser}. ` +
    (game.topScorer ? `${game.topScorer.name} paced the offense with ${game.topScorer.points} points.` : '');

  return {
    headline,
    subheadline,
    summary,
    severity,
    category: ArticleCategory.GAME_RESULT,
    tags,
    score: totalScore,
  };
}