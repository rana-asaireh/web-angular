import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFairEventItemComponent } from './career-fair-event-item.component';

describe('CareerFairEventItemComponent', () => {
	let component: CareerFairEventItemComponent;
	let fixture: ComponentFixture<CareerFairEventItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFairEventItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFairEventItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
