import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferRequisitionV2Component } from './offer-requisition-v2.component';

describe('OfferRequisitionV2Component', () => {
	let component: OfferRequisitionV2Component;
	let fixture: ComponentFixture<OfferRequisitionV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferRequisitionV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferRequisitionV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
