import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsRequisitionsV2Component } from './jobs-requisitions-v2.component';

describe('JobsRequisitionsV2Component', () => {
	let component: JobsRequisitionsV2Component;
	let fixture: ComponentFixture<JobsRequisitionsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsRequisitionsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsRequisitionsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
