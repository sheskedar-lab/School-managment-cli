export function tokenizeInput(input) {
  if (typeof input !== 'string') {
    return [];
  }
  const matches = input.trim().match(/(?:[^\s"]+|"[^"]*")+/g);
  if (!matches) {
    return [];
  }
  return matches.map((token) =>
    token.startsWith('"') && token.endsWith('"') ? token.slice(1, -1) : token
  );
}

export function parseCommand(input) {
  const tokens = tokenizeInput(input);
  if (tokens.length === 0) {
    return { command: null, subcommand: null, args: [] };
  }

  const [command, subcommand = null, ...args] = tokens;
  return {
    command: command.toLowerCase(),
    subcommand: subcommand ? subcommand.toLowerCase() : null,
    args,
  };
}
export function parseCommand(userInput) {
  const parts= userInput.trim().split(/\s+/);
  const command = parts[0];
  const subcommand = parts[1];
  const args = parts.slice(2);
  return { command, subcommand, args };
}
