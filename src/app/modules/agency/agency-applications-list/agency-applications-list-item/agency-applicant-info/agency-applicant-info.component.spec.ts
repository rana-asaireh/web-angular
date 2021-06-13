import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyApplicantInfoComponent } from './agency-applicant-info.component';

describe('AgencyApplicantInfoComponent', () => {
	let component: AgencyApplicantInfoComponent;
	let fixture: ComponentFixture<AgencyApplicantInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AgencyApplicantInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AgencyApplicantInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
