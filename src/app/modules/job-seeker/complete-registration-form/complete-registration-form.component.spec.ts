import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompleteRegistrationFormComponent } from './complete-registration-form.component';

describe('CompleteRegistrationFormComponent', () => {
	let component: CompleteRegistrationFormComponent;
	let fixture: ComponentFixture<CompleteRegistrationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CompleteRegistrationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CompleteRegistrationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
