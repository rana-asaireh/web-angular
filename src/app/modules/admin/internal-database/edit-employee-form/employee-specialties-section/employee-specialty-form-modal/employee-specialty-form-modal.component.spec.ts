import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeSpecialtyFormModalComponent } from './employee-specialty-form-modal.component';

describe('EmployeeSpecialtyFormModalComponent', () => {
	let component: EmployeeSpecialtyFormModalComponent;
	let fixture: ComponentFixture<EmployeeSpecialtyFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeSpecialtyFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeSpecialtyFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
