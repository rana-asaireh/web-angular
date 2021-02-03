import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferRequisitionSubmitComponent } from './offer-requisition-submit.component';

describe('OfferRequisitionSubmitComponent', () => {
	let component: OfferRequisitionSubmitComponent;
	let fixture: ComponentFixture<OfferRequisitionSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferRequisitionSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferRequisitionSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
