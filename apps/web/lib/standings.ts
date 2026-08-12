import { prisma } from '../db';

export interface TeamStanding {
  teamId: string;
  name: string;
  abbreviation: string;
  conference: string;
  wins: number;
  losses: number;
  winPct: number;
  gamesBehind: number;
  homeRecord: string;
  awayRecord: string;
  seed: number;
  status: 'PLAYOFFS' | 'PLAY_IN' | 'LOTTERY';
}

// Complete set of Western Conference Team Identifiers (Abbr, City, or Team Name)
const WESTERN_IDENTIFIERS = new Set([
  // Abbreviations
  'LAL', 'LAC', 'GSW', 'SAC', 'PHX', 'DAL', 'HOU', 'SAS', 'MEM', 'NOP', 'DEN', 'MIN', 'OKC', 'UTA', 'POR',
  // Cities / Full Names
  'LOS ANGELES', 'LA CLIPPERS', 'GOLDEN STATE', 'SACRAMENTO', 'PHOENIX', 'DALLAS', 'HOUSTON', 
  'SAN ANTONIO', 'MEMPHIS', 'NEW ORLEANS', 'DENVER', 'MINNESOTA', 'OKLAHOMA CITY', 'UTAH', 'PORTLAND',
  // Team Names
  'LAKERS', 'CLIPPERS', 'WARRIORS', 'KINGS', 'SUNS', 'MAVERICKS', 'ROCKETS', 
  'SPURS', 'GRIZZLIES', 'PELICANS', 'NUGGETS', 'TIMBERWOLVES', 'WOLVES', 'THUNDER', 'JAZZ', 'TRAIL BLAZERS', 'BLAZERS'
]);

/**
 * Calculates current season standings grouped by Conference.
 */
export async function getLeagueStandings(season: number = 2026) {
  const teams = await prisma.team.findMany();
  const playedGames = await prisma.game.findMany({
    where: { season, isPlayed: true },
  });

  const statsMap: Record<string, { wins: number; losses: number; homeWins: number; homeLosses: number; awayWins: number; awayLosses: number }> = {};

  teams.forEach((t) => {
    statsMap[t.id] = { wins: 0, losses: 0, homeWins: 0, homeLosses: 0, awayWins: 0, awayLosses: 0 };
  });

  // Calculate W/L from completed games
  for (const game of playedGames) {
    if (game.homeScore === null || game.awayScore === null) continue;

    const homeStats = statsMap[game.homeTeamId];
    const awayStats = statsMap[game.awayTeamId];

    if (!homeStats || !awayStats) continue;

    if (game.homeScore > game.awayScore) {
      homeStats.wins++;
      homeStats.homeWins++;
      awayStats.losses++;
      awayStats.awayLosses++;
    } else {
      awayStats.wins++;
      awayStats.awayWins++;
      homeStats.losses++;
      homeStats.homeLosses++;
    }
  }

  // Format into rich object array
  const formatted: TeamStanding[] = teams.map((team) => {
    const s = statsMap[team.id] ?? { wins: 0, losses: 0, homeWins: 0, homeLosses: 0, awayWins: 0, awayLosses: 0 };
    const total = s.wins + s.losses;
    const winPct = total > 0 ? parseFloat((s.wins / total).toFixed(3)) : 0.0;

    const rawTeam = team as unknown as { conference?: string; abbreviation?: string; city?: string; name?: string };
    let conference = rawTeam.conference;

    // Assign Conference accurately using Western Identifiers
    if (!conference) {
      const abbr = (rawTeam.abbreviation || '').toUpperCase();
      const city = (rawTeam.city || '').toUpperCase();
      const name = (rawTeam.name || '').toUpperCase();

      if (WESTERN_IDENTIFIERS.has(abbr) || WESTERN_IDENTIFIERS.has(city) || WESTERN_IDENTIFIERS.has(name)) {
        conference = 'Western';
      } else {
        conference = 'Eastern';
      }
    }

    return {
      teamId: team.id,
      name: team.name,
      abbreviation: rawTeam.abbreviation ?? team.name.slice(0, 3).toUpperCase(),
      conference,
      wins: s.wins,
      losses: s.losses,
      winPct,
      gamesBehind: 0,
      homeRecord: `${s.homeWins}-${s.homeLosses}`,
      awayRecord: `${s.awayWins}-${s.awayLosses}`,
      seed: 0,
      status: 'LOTTERY',
    };
  });

  // Helper to process, sort, and calculate Games Behind per conference
  const processConference = (confTeams: TeamStanding[]) => {
    confTeams.sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);

    const leader = confTeams[0];
    const leaderWins = leader ? leader.wins : 0;
    const leaderLosses = leader ? leader.losses : 0;

    return confTeams.map((team, index) => {
      const seed = index + 1;
      const gb = ((leaderWins - team.wins) + (team.losses - leaderLosses)) / 2;

      let status: 'PLAYOFFS' | 'PLAY_IN' | 'LOTTERY' = 'LOTTERY';
      if (seed <= 6) status = 'PLAYOFFS';
      else if (seed <= 10) status = 'PLAY_IN';

      return {
        ...team,
        seed,
        gamesBehind: Math.max(0, gb),
        status,
      };
    });
  };

  const eastern = processConference(formatted.filter((t) => t.conference === 'Eastern'));
  const western = processConference(formatted.filter((t) => t.conference === 'Western'));

  return { eastern, western };
}