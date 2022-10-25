import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationMultiFieldOptionComponent } from './registration-multi-field-option.component';

describe('RegistrationMultiFieldOptionComponent', () => {
	let component: RegistrationMultiFieldOptionComponent;
	let fixture: ComponentFixture<RegistrationMultiFieldOptionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationMultiFieldOptionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationMultiFieldOptionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
