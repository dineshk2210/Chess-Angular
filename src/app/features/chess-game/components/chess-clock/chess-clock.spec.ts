import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChessClock } from './chess-clock';

describe('ChessClock', () => {
  let component: ChessClock;
  let fixture: ComponentFixture<ChessClock>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChessClock],
    }).compileComponents();

    fixture = TestBed.createComponent(ChessClock);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
