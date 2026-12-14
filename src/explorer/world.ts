import type { Episode, Message, StartingFile } from "./types";

/** Only actual recorded files, with completed writes applied to the starting snapshot. */
export function completedFiles(
  starting: readonly StartingFile[],
  changes: Episode["changes"],
): StartingFile[] {
  const files = new Map(starting.map((file) => [file.path, file.text]));
  for (const change of changes) {
    if (change.text === null) files.delete(change.path);
    else files.set(change.path, change.text);
  }
  return [...files].map(([path, text]) => ({ path, text }));
}

/** Playback never fabricates intermediate messages or aligns independent runs. */
export function replayMessages(
  opening: Message,
  messages: readonly Message[],
  count: number,
): Message[] {
  const all = [opening, ...messages];
  return all.slice(0, Math.max(1, Math.min(all.length, Math.floor(count))));
}
