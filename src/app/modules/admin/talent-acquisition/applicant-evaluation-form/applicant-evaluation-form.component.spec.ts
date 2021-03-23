import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantEvaluationFormComponent } from './applicant-evaluation-form.component';

describe('ApplicantEvaluationFormComponent', () => {
	let component: ApplicantEvaluationFormComponent;
	let fixture: ComponentFixture<ApplicantEvaluationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantEvaluationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantEvaluationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
