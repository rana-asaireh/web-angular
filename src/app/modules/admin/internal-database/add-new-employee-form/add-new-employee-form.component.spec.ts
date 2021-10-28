import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewEmployeeFormComponent } from './add-new-employee-form.component';

describe('AddNewEmployeeFormComponent', () => {
	let component: AddNewEmployeeFormComponent;
	let fixture: ComponentFixture<AddNewEmployeeFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AddNewEmployeeFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AddNewEmployeeFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
