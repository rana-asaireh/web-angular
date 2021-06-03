import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadCvSubmitComponent } from './upload-cv-submit.component';

describe('UploadCvSubmitComponent', () => {
	let component: UploadCvSubmitComponent;
	let fixture: ComponentFixture<UploadCvSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UploadCvSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UploadCvSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
