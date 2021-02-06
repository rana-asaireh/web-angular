import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferRequisitionSubmitFormComponent } from './offer-requisition-submit-form.component';

describe('OfferRequisitionSubmitFormComponent', () => {
	let component: OfferRequisitionSubmitFormComponent;
	let fixture: ComponentFixture<OfferRequisitionSubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferRequisitionSubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferRequisitionSubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
