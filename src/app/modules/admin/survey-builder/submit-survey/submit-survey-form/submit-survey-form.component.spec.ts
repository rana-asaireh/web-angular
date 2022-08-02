import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitSurveyFormComponent } from './submit-survey-form.component';

describe('SubmitSurveyFormComponent', () => {
	let component: SubmitSurveyFormComponent;
	let fixture: ComponentFixture<SubmitSurveyFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitSurveyFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitSurveyFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
