import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormSettingsModalComponent } from './registration-form-settings-modal.component';

describe('RegistrationFormSettingsModalComponent', () => {
	let component: RegistrationFormSettingsModalComponent;
	let fixture: ComponentFixture<RegistrationFormSettingsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormSettingsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormSettingsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
