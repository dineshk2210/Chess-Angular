
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-chess-piece',
  standalone: true,
  imports: [],
  templateUrl: './chess-pieces.html',
  styleUrls: ['./chess-pieces.css']
})
export class ChessPiecesComponent {

  @Input() piece!: {
    type: string;
    color: string;
    symbol: string;
  };
}