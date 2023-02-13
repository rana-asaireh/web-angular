import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFairEventsFormComponent } from './career-fair-events-form.component';

describe('CareerFairEventsFormComponent', () => {
	let component: CareerFairEventsFormComponent;
	let fixture: ComponentFixture<CareerFairEventsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFairEventsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFairEventsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
