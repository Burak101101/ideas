export type Donation = { date: string; cents: number; state: string };

export type Registration = {
  /** Date of the last registration or renewal filing (YYYY-MM-DD); "" = not entered yet. */
  lastFiled: string;
};

export type AppState = {
  donations: Donation[];
  /** File name of the last import, for display. */
  sourceFile: string;
  registrations: Record<string, Registration>;
  /** Organization's fiscal year end month (1–12); 0 = not set. */
  fiscalYearEndMonth: number;
};
