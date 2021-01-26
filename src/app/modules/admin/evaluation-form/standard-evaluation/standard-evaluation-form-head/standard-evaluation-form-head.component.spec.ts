import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardEvaluationFormHeadComponent } from './standard-evaluation-form-head.component';

describe('StandardEvaluationFormHeadComponent', () => {
  let component: StandardEvaluationFormHeadComponent;
  let fixture: ComponentFixture<StandardEvaluationFormHeadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StandardEvaluationFormHeadComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardEvaluationFormHeadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
