import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluationFormsListComponent } from './evaluation-forms-list.component';

describe('EvaluationFormsListComponent', () => {
  let component: EvaluationFormsListComponent;
  let fixture: ComponentFixture<EvaluationFormsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EvaluationFormsListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EvaluationFormsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
