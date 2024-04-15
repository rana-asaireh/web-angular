import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectSuggestedDatesComponent } from './select-suggested-dates.component';

describe('SelectSuggestedDatesComponent', () => {
  let component: SelectSuggestedDatesComponent;
  let fixture: ComponentFixture<SelectSuggestedDatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectSuggestedDatesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectSuggestedDatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
