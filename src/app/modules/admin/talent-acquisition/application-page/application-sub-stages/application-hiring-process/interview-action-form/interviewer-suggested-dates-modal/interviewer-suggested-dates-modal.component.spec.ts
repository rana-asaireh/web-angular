import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewerSuggestedDatesModalComponent } from './interviewer-suggested-dates-modal.component';

describe('InterviewerSuggestedDatesModalComponent', () => {
  let component: InterviewerSuggestedDatesModalComponent;
  let fixture: ComponentFixture<InterviewerSuggestedDatesModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InterviewerSuggestedDatesModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InterviewerSuggestedDatesModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
