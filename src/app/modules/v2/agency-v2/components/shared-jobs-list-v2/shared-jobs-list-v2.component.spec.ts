import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedJobsListV2Component } from './shared-jobs-list-v2.component';

describe('SharedJobsListV2Component', () => {
	let component: SharedJobsListV2Component;
	let fixture: ComponentFixture<SharedJobsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedJobsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedJobsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
