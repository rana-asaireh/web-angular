import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencySharedApplicationsListV2Component } from './agency-shared-applications-list-v2.component';

describe('AgencySharedApplicationsListV2Component', () => {
	let component: AgencySharedApplicationsListV2Component;
	let fixture: ComponentFixture<AgencySharedApplicationsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencySharedApplicationsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencySharedApplicationsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
