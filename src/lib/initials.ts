/** The first letters of a name, for an avatar: «Maksym Shkarupa» gives «MS». */
export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join('');
