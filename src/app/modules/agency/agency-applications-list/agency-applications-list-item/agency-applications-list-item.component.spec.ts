import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyApplicationsListItemComponent } from './agency-applications-list-item.component';

describe('AgencyApplicationsListItemComponent', () => {
	let component: AgencyApplicationsListItemComponent;
	let fixture: ComponentFixture<AgencyApplicationsListItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyApplicationsListItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyApplicationsListItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
