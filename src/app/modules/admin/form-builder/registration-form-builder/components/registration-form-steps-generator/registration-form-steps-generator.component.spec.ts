import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormStepsGeneratorComponent } from './registration-form-steps-generator.component';

describe('RegistrationFormStepsGeneratorComponent', () => {
	let component: RegistrationFormStepsGeneratorComponent;
	let fixture: ComponentFixture<RegistrationFormStepsGeneratorComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormStepsGeneratorComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormStepsGeneratorComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
