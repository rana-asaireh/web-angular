import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeAdditionalInformationSectionComponent } from './employee-additional-information-section.component';

describe('EmployeeAdditionalInformationSectionComponent', () => {
	let component: EmployeeAdditionalInformationSectionComponent;
	let fixture: ComponentFixture<EmployeeAdditionalInformationSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeAdditionalInformationSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeAdditionalInformationSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
