import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuggestedCandidatesComponent } from './suggested-candidates.component';

describe('CandidateSearchPageComponent', () => {
	let component: SuggestedCandidatesComponent;
	let fixture: ComponentFixture<SuggestedCandidatesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SuggestedCandidatesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SuggestedCandidatesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
