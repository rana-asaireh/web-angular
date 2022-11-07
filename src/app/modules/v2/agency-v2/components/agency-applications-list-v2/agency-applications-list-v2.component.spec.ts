import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyApplicationsListV2Component } from './agency-applications-list-v2.component';

describe('AgencyApplicationsListV2Component', () => {
	let component: AgencyApplicationsListV2Component;
	let fixture: ComponentFixture<AgencyApplicationsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyApplicationsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyApplicationsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
