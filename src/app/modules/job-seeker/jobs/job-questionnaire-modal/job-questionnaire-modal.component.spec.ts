import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobQuestionnaireModalComponent } from './job-questionnaire-modal.component';

describe('JobQuestionnaireModalComponent', () => {
	let component: JobQuestionnaireModalComponent;
	let fixture: ComponentFixture<JobQuestionnaireModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobQuestionnaireModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobQuestionnaireModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
