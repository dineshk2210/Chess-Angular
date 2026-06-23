export interface ClockState {
  whiteTime: number;
  blackTime: number;
  activeColor: 'white' | 'black';
  isRunning: boolean;
}