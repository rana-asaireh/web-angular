import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedEvaluationSurveyListComponent } from './shared-evaluation-survey-list.component';

describe('SharedEvaluationSurveyListComponent', () => {
	let component: SharedEvaluationSurveyListComponent;
	let fixture: ComponentFixture<SharedEvaluationSurveyListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedEvaluationSurveyListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedEvaluationSurveyListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
