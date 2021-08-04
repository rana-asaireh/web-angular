import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadCvFormComponent } from './upload-cv-form.component';

describe('UploadCvFormComponent', () => {
  let component: UploadCvFormComponent;
  let fixture: ComponentFixture<UploadCvFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UploadCvFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadCvFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
