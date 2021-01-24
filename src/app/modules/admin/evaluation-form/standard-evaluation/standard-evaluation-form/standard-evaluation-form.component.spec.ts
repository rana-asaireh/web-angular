import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardEvaluationFormComponent } from './standard-evaluation-form.component';

describe('StandardEvaluationFormComponent', () => {
  let component: StandardEvaluationFormComponent;
  let fixture: ComponentFixture<StandardEvaluationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StandardEvaluationFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardEvaluationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
