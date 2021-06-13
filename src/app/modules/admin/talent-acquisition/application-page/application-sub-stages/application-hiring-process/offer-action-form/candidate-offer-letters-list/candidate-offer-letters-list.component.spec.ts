import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CandidateOfferLettersListComponent } from './candidate-offer-letters-list.component';

describe('CandidateOfferLettersListComponent', () => {
	let component: CandidateOfferLettersListComponent;
	let fixture: ComponentFixture<CandidateOfferLettersListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CandidateOfferLettersListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CandidateOfferLettersListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
