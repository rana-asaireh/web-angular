import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedEvaluationSurveyThemeListComponent } from './shared-evaluation-survey-theme-list.component';

describe('SharedEvaluationSurveyThemeListComponent', () => {
	let component: SharedEvaluationSurveyThemeListComponent;
	let fixture: ComponentFixture<SharedEvaluationSurveyThemeListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedEvaluationSurveyThemeListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedEvaluationSurveyThemeListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
