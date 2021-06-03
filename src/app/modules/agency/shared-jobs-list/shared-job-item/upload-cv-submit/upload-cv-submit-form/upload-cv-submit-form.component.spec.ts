import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadCvSubmitFormComponent } from './upload-cv-submit-form.component';

describe('UploadCvSubmitFormComponent', () => {
	let component: UploadCvSubmitFormComponent;
	let fixture: ComponentFixture<UploadCvSubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UploadCvSubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UploadCvSubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
