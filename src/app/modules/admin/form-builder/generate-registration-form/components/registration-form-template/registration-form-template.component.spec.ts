import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationFormTemplateComponent } from './registration-form-template.component';

describe('RegistrationFormTemplateComponent', () => {
	let component: RegistrationFormTemplateComponent;
	let fixture: ComponentFixture<RegistrationFormTemplateComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RegistrationFormTemplateComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RegistrationFormTemplateComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
