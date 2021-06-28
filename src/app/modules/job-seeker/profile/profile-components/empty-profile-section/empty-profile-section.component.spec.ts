import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmptyProfileSectionComponent } from './empty-profile-section.component';

describe('EmptyProfileSectionComponent', () => {
  let component: EmptyProfileSectionComponent;
  let fixture: ComponentFixture<EmptyProfileSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmptyProfileSectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmptyProfileSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
