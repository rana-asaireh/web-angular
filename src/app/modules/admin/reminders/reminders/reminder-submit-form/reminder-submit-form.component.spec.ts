import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReminderSubmitFormComponent } from './reminder-submit-form.component';

describe('ReminderSubmitFormComponent', () => {
  let component: ReminderSubmitFormComponent;
  let fixture: ComponentFixture<ReminderSubmitFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReminderSubmitFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReminderSubmitFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
