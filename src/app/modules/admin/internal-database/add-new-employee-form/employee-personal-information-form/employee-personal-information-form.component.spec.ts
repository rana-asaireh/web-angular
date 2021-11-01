import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeePersonalInformationFormComponent } from './employee-personal-information-form.component';

describe('EmployeePersonalInformationFormComponent', () => {
	let component: EmployeePersonalInformationFormComponent;
	let fixture: ComponentFixture<EmployeePersonalInformationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeePersonalInformationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeePersonalInformationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
