import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitJobQuestionGroupFormComponent } from './submit-job-question-group-form.component';

describe('SubmitJobQuestionGroupFormComponent', () => {
	let component: SubmitJobQuestionGroupFormComponent;
	let fixture: ComponentFixture<SubmitJobQuestionGroupFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitJobQuestionGroupFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitJobQuestionGroupFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
