import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferBenefitsModalComponent } from './offer-benefits-modal.component';

describe('OfferBenefitsModalComponent', () => {
	let component: OfferBenefitsModalComponent;
	let fixture: ComponentFixture<OfferBenefitsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferBenefitsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferBenefitsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
