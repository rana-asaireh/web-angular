import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkFeedbackFileUploadCheckModalComponent } from './bulk-feedback-file-upload-check-modal.component';

describe('BulkFeedbackFileUploadCheckModalComponent', () => {
	let component: BulkFeedbackFileUploadCheckModalComponent;
	let fixture: ComponentFixture<BulkFeedbackFileUploadCheckModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BulkFeedbackFileUploadCheckModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BulkFeedbackFileUploadCheckModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
