import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnsiteInvitationOfferStatusComponent } from './onsite-invitation-offer-status.component';

describe('OnsiteInvitationOfferStatusComponent', () => {
	let component: OnsiteInvitationOfferStatusComponent;
	let fixture: ComponentFixture<OnsiteInvitationOfferStatusComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OnsiteInvitationOfferStatusComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OnsiteInvitationOfferStatusComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
