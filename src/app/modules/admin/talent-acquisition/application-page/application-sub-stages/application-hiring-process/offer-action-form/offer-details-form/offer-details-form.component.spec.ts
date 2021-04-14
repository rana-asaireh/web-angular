import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferDetailsFormComponent } from './offer-details-form.component';

describe('OfferDetailsFormComponent', () => {
	let component: OfferDetailsFormComponent;
	let fixture: ComponentFixture<OfferDetailsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferDetailsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferDetailsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
