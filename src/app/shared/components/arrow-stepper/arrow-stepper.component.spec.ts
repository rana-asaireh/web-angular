import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArrowStepperComponent } from './arrow-stepper.component';

describe('ArrowStepperComponent', () => {
  let component: ArrowStepperComponent;
  let fixture: ComponentFixture<ArrowStepperComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ArrowStepperComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ArrowStepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
