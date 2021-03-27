import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadCandidateCvModalComponent } from './upload-candidate-cv-modal.component';

describe('UploadCandidateCvModalComponent', () => {
	let component: UploadCandidateCvModalComponent;
	let fixture: ComponentFixture<UploadCandidateCvModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UploadCandidateCvModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UploadCandidateCvModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
