import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormFillTypeComponent } from './registration-form-fill-type.component';

describe('RegistrationFormFillTypeComponent', () => {
	let component: RegistrationFormFillTypeComponent;
	let fixture: ComponentFixture<RegistrationFormFillTypeComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormFillTypeComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormFillTypeComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
