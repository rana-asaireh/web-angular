import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferRequisitionOrgModalComponent } from './offer-requisition-org-modal.component';

describe('OfferRequisitionOrgModalComponent', () => {
	let component: OfferRequisitionOrgModalComponent;
	let fixture: ComponentFixture<OfferRequisitionOrgModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferRequisitionOrgModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferRequisitionOrgModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
