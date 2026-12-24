/** The chat prompt that was scored in eval/. Shown on the page and used by the script, so the two cannot drift apart. */
export const chatPrompt = (message: string) =>
  `A job seeker typed this into a chat box:

${message}

Which of these did they explicitly state? role (the kind of job they want), level (seniority or career stage, years alone do not count), country (where they are based or can work, a place they rule out does not count), salary (a pay target), experience (anything about past work, studies or years).
Reply as {"role":true|false,"level":true|false,"country":true|false,"salary":true|false,"experience":true|false}`;
