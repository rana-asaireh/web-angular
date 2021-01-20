import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StandardEvaluationComponent } from './standard-evaluation.component';

describe('StandardEvaluationComponent', () => {
  let component: StandardEvaluationComponent;
  let fixture: ComponentFixture<StandardEvaluationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StandardEvaluationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StandardEvaluationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
