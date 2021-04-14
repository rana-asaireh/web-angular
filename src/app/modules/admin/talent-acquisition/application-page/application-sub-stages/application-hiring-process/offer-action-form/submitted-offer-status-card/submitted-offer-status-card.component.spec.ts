import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmittedOfferStatusCardComponent } from './submitted-offer-status-card.component';

describe('SubmittedOfferStatusCardComponent', () => {
	let component: SubmittedOfferStatusCardComponent;
	let fixture: ComponentFixture<SubmittedOfferStatusCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmittedOfferStatusCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmittedOfferStatusCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
