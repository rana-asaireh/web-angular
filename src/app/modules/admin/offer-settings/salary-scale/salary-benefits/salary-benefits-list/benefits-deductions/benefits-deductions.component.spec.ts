import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobBenefitsAndDeductionSectionComponent } from './benefits-deductions.component';

describe('JobBenefitsAndDeductionSectionComponent', () => {
	let component: JobBenefitsAndDeductionSectionComponent;
	let fixture: ComponentFixture<JobBenefitsAndDeductionSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobBenefitsAndDeductionSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobBenefitsAndDeductionSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
