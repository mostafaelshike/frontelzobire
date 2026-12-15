import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Hostory } from './hostory';

describe('Hostory', () => {
  let component: Hostory;
  let fixture: ComponentFixture<Hostory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Hostory]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Hostory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
