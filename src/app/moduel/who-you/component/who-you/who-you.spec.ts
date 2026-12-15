import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhoYou } from './who-you';

describe('WhoYou', () => {
  let component: WhoYou;
  let fixture: ComponentFixture<WhoYou>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WhoYou]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WhoYou);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
