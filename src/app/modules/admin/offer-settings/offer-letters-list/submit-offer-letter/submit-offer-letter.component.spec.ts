import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitOfferLetterComponent } from './submit-offer-letter.component';

describe('SubmitOfferLetterComponent', () => {
	let component: SubmitOfferLetterComponent;
	let fixture: ComponentFixture<SubmitOfferLetterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitOfferLetterComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitOfferLetterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
