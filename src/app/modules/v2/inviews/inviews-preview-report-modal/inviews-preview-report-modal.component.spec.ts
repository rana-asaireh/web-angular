import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsPreviewReportModalComponent } from './inviews-preview-report-modal.component';

describe('InviewsPreviewReportModalComponent', () => {
	let component: InviewsPreviewReportModalComponent;
	let fixture: ComponentFixture<InviewsPreviewReportModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsPreviewReportModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsPreviewReportModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
