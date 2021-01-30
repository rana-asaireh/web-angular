import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectOrgTypeComponent } from './select-org-type.component';

describe('SelectOrgTypeComponent', () => {
  let component: SelectOrgTypeComponent;
  let fixture: ComponentFixture<SelectOrgTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectOrgTypeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectOrgTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
