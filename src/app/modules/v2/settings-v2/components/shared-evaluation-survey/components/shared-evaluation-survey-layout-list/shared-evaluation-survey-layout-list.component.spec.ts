import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedEvaluationSurveyLayoutListComponent } from './shared-evaluation-survey-layout-list.component';

describe('SharedEvaluationSurveyLayoutListComponent', () => {
	let component: SharedEvaluationSurveyLayoutListComponent;
	let fixture: ComponentFixture<SharedEvaluationSurveyLayoutListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedEvaluationSurveyLayoutListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedEvaluationSurveyLayoutListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
