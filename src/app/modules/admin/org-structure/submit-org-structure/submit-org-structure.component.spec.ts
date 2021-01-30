import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitOrgStructureComponent } from './submit-org-structure.component';

describe('SubmitOrgStructureComponent', () => {
  let component: SubmitOrgStructureComponent;
  let fixture: ComponentFixture<SubmitOrgStructureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubmitOrgStructureComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubmitOrgStructureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
