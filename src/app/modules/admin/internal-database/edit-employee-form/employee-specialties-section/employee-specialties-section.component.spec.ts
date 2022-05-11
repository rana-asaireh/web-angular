import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeSpecialtiesSectionComponent } from './employee-specialties-section.component';

describe('EmployeeSpecialtiesSectionComponent', () => {
	let component: EmployeeSpecialtiesSectionComponent;
	let fixture: ComponentFixture<EmployeeSpecialtiesSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeSpecialtiesSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeSpecialtiesSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
