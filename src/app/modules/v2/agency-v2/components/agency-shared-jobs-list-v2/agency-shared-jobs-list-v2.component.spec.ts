import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencySharedJobsListV2Component } from './agency-shared-jobs-list-v2.component';

describe('AgencySharedJobsListV2Component', () => {
	let component: AgencySharedJobsListV2Component;
	let fixture: ComponentFixture<AgencySharedJobsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencySharedJobsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencySharedJobsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
