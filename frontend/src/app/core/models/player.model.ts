export type PlayerColor = 'white' | 'black' | 'random';

export interface Player {
  id: string;
  name: string;
  color: PlayerColor;
}
