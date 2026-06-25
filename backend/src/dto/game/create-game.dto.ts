export interface CreateGameDto {

    opponentId?: string;

    playerColor: 'white' | 'black' | 'random';

    initialTime: number;

}