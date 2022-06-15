import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SurveyLayoutPreviewComponent } from './survey-layout-preview.component';

describe('SurveyLayoutPreviewComponent', () => {
	let component: SurveyLayoutPreviewComponent;
	let fixture: ComponentFixture<SurveyLayoutPreviewComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SurveyLayoutPreviewComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SurveyLayoutPreviewComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
