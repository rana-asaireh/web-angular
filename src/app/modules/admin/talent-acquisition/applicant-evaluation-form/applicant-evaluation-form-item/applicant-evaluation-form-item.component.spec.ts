import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicantEvaluationFormItemComponent } from './applicant-evaluation-form-item.component';

describe('ApplicantEvaluationFormItemComponent', () => {
	let component: ApplicantEvaluationFormItemComponent;
	let fixture: ComponentFixture<ApplicantEvaluationFormItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicantEvaluationFormItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicantEvaluationFormItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
