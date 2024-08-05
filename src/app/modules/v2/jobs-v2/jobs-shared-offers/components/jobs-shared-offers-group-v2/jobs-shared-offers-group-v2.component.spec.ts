import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsSharedOffersGroupV2Component } from './jobs-shared-offers-group-v2.component';

describe('JobsSharedOffersGroupV2Component', () => {
	let component: JobsSharedOffersGroupV2Component;
	let fixture: ComponentFixture<JobsSharedOffersGroupV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsSharedOffersGroupV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsSharedOffersGroupV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
