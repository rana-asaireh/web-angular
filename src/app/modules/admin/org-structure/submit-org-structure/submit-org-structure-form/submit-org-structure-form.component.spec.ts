import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitOrgStructureFormComponent } from './submit-org-structure-form.component';

describe('SubmitOrgStructureFormComponent', () => {
  let component: SubmitOrgStructureFormComponent;
  let fixture: ComponentFixture<SubmitOrgStructureFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubmitOrgStructureFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubmitOrgStructureFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
