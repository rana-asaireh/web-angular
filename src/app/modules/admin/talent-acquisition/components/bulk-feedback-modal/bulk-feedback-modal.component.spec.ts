import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkFeedbackModalComponent } from './bulk-feedback-modal.component';

describe('BulkFeedbackModalComponent', () => {
	let component: BulkFeedbackModalComponent;
	let fixture: ComponentFixture<BulkFeedbackModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BulkFeedbackModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BulkFeedbackModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
