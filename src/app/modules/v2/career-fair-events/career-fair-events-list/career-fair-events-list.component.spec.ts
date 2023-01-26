import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFairEventsListComponent } from './career-fair-events-list.component';

describe('CareerFairEventsListComponent', () => {
	let component: CareerFairEventsListComponent;
	let fixture: ComponentFixture<CareerFairEventsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFairEventsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFairEventsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
