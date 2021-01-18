import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitEvaluationFormComponent } from './submit-evaluation-form.component';

describe('SubmitEvaluationFormComponent', () => {
  let component: SubmitEvaluationFormComponent;
  let fixture: ComponentFixture<SubmitEvaluationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubmitEvaluationFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubmitEvaluationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
