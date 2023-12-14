import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyLayoutPreviewModalComponent } from './survey-layout-preview-modal.component';

describe('SurveyLayoutPreviewModalComponent', () => {
	let component: SurveyLayoutPreviewModalComponent;
	let fixture: ComponentFixture<SurveyLayoutPreviewModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyLayoutPreviewModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyLayoutPreviewModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
