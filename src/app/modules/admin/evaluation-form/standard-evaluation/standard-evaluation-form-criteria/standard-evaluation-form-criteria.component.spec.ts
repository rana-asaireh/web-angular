import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { StandardEvaluationFormCriteriaComponent } from './standard-evaluation-form-criteria.component';

describe('StandardEvaluationFormCriteriaComponent', () => {
  let component: StandardEvaluationFormCriteriaComponent;
  let fixture: ComponentFixture<StandardEvaluationFormCriteriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StandardEvaluationFormCriteriaComponent ],
      imports: [TranslateModule.forRoot()]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardEvaluationFormCriteriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
