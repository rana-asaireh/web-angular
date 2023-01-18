import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsSharedOffersActionsModalV2Component } from './jobs-shared-offers-actions-modal-v2.component';

describe('JobsSharedOffersActionsModalV2Component', () => {
	let component: JobsSharedOffersActionsModalV2Component;
	let fixture: ComponentFixture<JobsSharedOffersActionsModalV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsSharedOffersActionsModalV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsSharedOffersActionsModalV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
