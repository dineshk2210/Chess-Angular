import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FILES, PIECE_GLYPHS } from '../../core/constants/chess.constants';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent {
  private readonly auth = inject(AuthService);
  readonly currentUser = this.auth.currentUser;

  private readonly blackBackRank = [
    PIECE_GLYPHS.black.r,
    PIECE_GLYPHS.black.n,
    PIECE_GLYPHS.black.b,
    PIECE_GLYPHS.black.q,
    PIECE_GLYPHS.black.k,
    PIECE_GLYPHS.black.b,
    PIECE_GLYPHS.black.n,
    PIECE_GLYPHS.black.r,
  ];

  private readonly whiteBackRank = [
    PIECE_GLYPHS.white.r,
    PIECE_GLYPHS.white.n,
    PIECE_GLYPHS.white.b,
    PIECE_GLYPHS.white.q,
    PIECE_GLYPHS.white.k,
    PIECE_GLYPHS.white.b,
    PIECE_GLYPHS.white.n,
    PIECE_GLYPHS.white.r,
  ];

  readonly previewSquares = Array.from({ length: 64 }, (_, index) => {
    const rank = String(8 - Math.floor(index / 8));

    return {
      index,
      file: FILES[index % 8],
      rank,
      light: (index + Number(rank)) % 2 === 0,
      piece: this.pieceAt(index),
    };
  });

  constructor(private readonly router: Router) {}

  startGame(): void {
    void this.router.navigateByUrl('/setup');
  }

  private pieceAt(index: number): string {
    if (index < 8) {
      return this.blackBackRank[index];
    }

    if (index >= 8 && index < 16) {
      return PIECE_GLYPHS.black.p;
    }

    if (index >= 48 && index < 56) {
      return PIECE_GLYPHS.white.p;
    }

    if (index >= 56) {
      return this.whiteBackRank[index - 56];
    }

    return '';
  }
}
