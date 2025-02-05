import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobBenefitsDeductionSectionComponent } from './benefits-deductions.component';

describe('JobBenefitsAndDeductionSectionComponent', () => {
	let component: JobBenefitsDeductionSectionComponent;
	let fixture: ComponentFixture<JobBenefitsDeductionSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobBenefitsDeductionSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobBenefitsDeductionSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
