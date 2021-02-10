import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleRegistrationFieldComponent } from './single-registration-field.component';

describe('SingleRegistrationFieldComponent', () => {
	let component: SingleRegistrationFieldComponent;
	let fixture: ComponentFixture<SingleRegistrationFieldComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SingleRegistrationFieldComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SingleRegistrationFieldComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
