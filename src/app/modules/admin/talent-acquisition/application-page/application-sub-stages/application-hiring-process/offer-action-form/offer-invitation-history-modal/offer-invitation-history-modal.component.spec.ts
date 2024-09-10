import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferInvitationHistoryModalComponent } from './offer-invitation-history-modal.component';

describe('OfferInvitationHistoryModalComponent', () => {
	let component: OfferInvitationHistoryModalComponent;
	let fixture: ComponentFixture<OfferInvitationHistoryModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferInvitationHistoryModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferInvitationHistoryModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
