import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormSectionFormComponent } from './registration-form-section-form.component';

describe('RegistrationFormSectionFormComponent', () => {
	let component: RegistrationFormSectionFormComponent;
	let fixture: ComponentFixture<RegistrationFormSectionFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormSectionFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormSectionFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
