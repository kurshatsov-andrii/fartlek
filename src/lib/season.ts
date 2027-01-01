/** The season the upcoming listings (calendar, starts, map) are about. Earlier years appear only among completed starts. */
export const SEASON_YEAR = "2027";
export const SEASON_START = `${SEASON_YEAR}-01-01`;
/** Years offered as a choice in upcoming listings; add the next year once its starts are published. */
export const SEASON_YEARS: string[] = [SEASON_YEAR];
export const inSeason = (date: string | null | undefined) => !!date && date >= SEASON_START;
