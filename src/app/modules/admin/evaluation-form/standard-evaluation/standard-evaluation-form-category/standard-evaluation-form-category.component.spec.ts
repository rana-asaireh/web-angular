import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardEvaluationFormCategoryComponent } from './standard-evaluation-form-category.component';

describe('StandardEvaluationFormCategoryComponent', () => {
  let component: StandardEvaluationFormCategoryComponent;
  let fixture: ComponentFixture<StandardEvaluationFormCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StandardEvaluationFormCategoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardEvaluationFormCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
