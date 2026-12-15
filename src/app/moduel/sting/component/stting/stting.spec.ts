import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Stting } from './stting';

describe('Stting', () => {
  let component: Stting;
  let fixture: ComponentFixture<Stting>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Stting]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Stting);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
