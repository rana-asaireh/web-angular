import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormTopSectionComponent } from './form-top-section.component';

describe('FormTopSectionComponent', () => {
  let component: FormTopSectionComponent;
  let fixture: ComponentFixture<FormTopSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormTopSectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormTopSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
