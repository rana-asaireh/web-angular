import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobSubmitBenefitsListV2Component } from './job-submit-benefits-list-v2.component';

describe('JobSubmitBenefitsListV2Component', () => {
	let component: JobSubmitBenefitsListV2Component;
	let fixture: ComponentFixture<JobSubmitBenefitsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobSubmitBenefitsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobSubmitBenefitsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
