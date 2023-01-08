import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CareerFariEventCandidateItemComponent } from './career-fari-event-candidate-item.component';

describe('CareerFariEventCandidateItemComponent', () => {
	let component: CareerFariEventCandidateItemComponent;
	let fixture: ComponentFixture<CareerFariEventCandidateItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CareerFariEventCandidateItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CareerFariEventCandidateItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
