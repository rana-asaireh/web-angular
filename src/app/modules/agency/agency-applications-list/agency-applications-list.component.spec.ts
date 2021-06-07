import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyApplicationsListComponent } from './agency-applications-list.component';

describe('AgencyApplicationsListComponent', () => {
	let component: AgencyApplicationsListComponent;
	let fixture: ComponentFixture<AgencyApplicationsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyApplicationsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyApplicationsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
