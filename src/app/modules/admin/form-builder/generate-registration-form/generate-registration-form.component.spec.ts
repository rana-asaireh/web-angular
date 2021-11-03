import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateRegistrationFormComponent } from './generate-registration-form.component';

describe('GenerateRegistrationFormComponent', () => {
	let component: GenerateRegistrationFormComponent;
	let fixture: ComponentFixture<GenerateRegistrationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [GenerateRegistrationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(GenerateRegistrationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
