import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolesSubmitFormComponent } from './roles-submit-form.component';

describe('RolesSubmitFormComponent', () => {
  let component: RolesSubmitFormComponent;
  let fixture: ComponentFixture<RolesSubmitFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RolesSubmitFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RolesSubmitFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
