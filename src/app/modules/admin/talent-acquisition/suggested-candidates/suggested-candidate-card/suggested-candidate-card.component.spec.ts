import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuggestedCandidateCardComponent } from './suggested-candidate-card.component';

describe('SuggestedCandidateCardComponent', () => {
	let component: SuggestedCandidateCardComponent;
	let fixture: ComponentFixture<SuggestedCandidateCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SuggestedCandidateCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SuggestedCandidateCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
