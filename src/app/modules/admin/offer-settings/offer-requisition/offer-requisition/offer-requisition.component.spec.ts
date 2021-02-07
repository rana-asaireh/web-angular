import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferRequisitionComponent } from './offer-requisition.component';

describe('OfferRequisitionComponent', () => {
	let component: OfferRequisitionComponent;
	let fixture: ComponentFixture<OfferRequisitionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferRequisitionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferRequisitionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
