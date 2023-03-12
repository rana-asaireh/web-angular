import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyApplicationsListItemsComponent } from './agency-applications-list-items.component';

describe('AgencyApplicationsListItemsComponent', () => {
	let component: AgencyApplicationsListItemsComponent;
	let fixture: ComponentFixture<AgencyApplicationsListItemsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyApplicationsListItemsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyApplicationsListItemsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
