import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFairEventCandidateItemComponent } from './career-fair-event-candidate-item.component';

describe('CareerFairEventCandidateItemComponent', () => {
	let component: CareerFairEventCandidateItemComponent;
	let fixture: ComponentFixture<CareerFairEventCandidateItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFairEventCandidateItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFairEventCandidateItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
