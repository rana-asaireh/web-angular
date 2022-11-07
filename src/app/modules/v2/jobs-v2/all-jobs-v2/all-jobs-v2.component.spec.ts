import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllJobsV2Component } from './all-jobs-v2.component';

describe('AllJobsV2Component', () => {
	let component: AllJobsV2Component;
	let fixture: ComponentFixture<AllJobsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AllJobsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AllJobsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
