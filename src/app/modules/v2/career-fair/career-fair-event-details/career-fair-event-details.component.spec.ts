import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFairEventDetailsComponent } from './career-fair-event-details.component';

describe('CareerFairEventDetailsComponent', () => {
	let component: CareerFairEventDetailsComponent;
	let fixture: ComponentFixture<CareerFairEventDetailsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFairEventDetailsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFairEventDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
