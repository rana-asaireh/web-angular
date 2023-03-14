import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFairEventCandidatesComponent } from './career-fair-event-candidates.component';

describe('CareerFairEventCandidatesComponent', () => {
	let component: CareerFairEventCandidatesComponent;
	let fixture: ComponentFixture<CareerFairEventCandidatesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFairEventCandidatesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFairEventCandidatesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
