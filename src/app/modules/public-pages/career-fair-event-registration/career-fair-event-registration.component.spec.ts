import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFairEventRegistrationComponent } from './career-fair-event-registration.component';

describe('CareerFairEventRegistrationComponent', () => {
	let component: CareerFairEventRegistrationComponent;
	let fixture: ComponentFixture<CareerFairEventRegistrationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFairEventRegistrationComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFairEventRegistrationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
