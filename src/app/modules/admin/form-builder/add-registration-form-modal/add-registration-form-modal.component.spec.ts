import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRegistrationFormModalComponent } from './add-registration-form-modal.component';

describe('AddRegistrationFormModalComponent', () => {
	let component: AddRegistrationFormModalComponent;
	let fixture: ComponentFixture<AddRegistrationFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AddRegistrationFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AddRegistrationFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
