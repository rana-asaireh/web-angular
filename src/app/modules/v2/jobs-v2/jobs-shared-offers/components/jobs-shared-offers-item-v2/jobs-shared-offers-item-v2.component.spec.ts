import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsSharedOffersItemV2Component } from './jobs-shared-offers-item-v2.component';

describe('JobsSharedOffersItemV2Component', () => {
	let component: JobsSharedOffersItemV2Component;
	let fixture: ComponentFixture<JobsSharedOffersItemV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsSharedOffersItemV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsSharedOffersItemV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
