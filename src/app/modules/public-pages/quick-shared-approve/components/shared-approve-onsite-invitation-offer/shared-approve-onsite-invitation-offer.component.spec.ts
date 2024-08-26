import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApproveOnsiteInvitationOfferComponent } from './shared-approve-onsite-invitation-offer.component';

describe('SharedApproveOnsiteInvitationOfferComponent', () => {
	let component: SharedApproveOnsiteInvitationOfferComponent;
	let fixture: ComponentFixture<SharedApproveOnsiteInvitationOfferComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApproveOnsiteInvitationOfferComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApproveOnsiteInvitationOfferComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
