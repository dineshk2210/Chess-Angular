import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChessPieces } from './chess-pieces';

describe('ChessPieces', () => {
  let component: ChessPieces;
  let fixture: ComponentFixture<ChessPieces>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChessPieces],
    }).compileComponents();

    fixture = TestBed.createComponent(ChessPieces);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
