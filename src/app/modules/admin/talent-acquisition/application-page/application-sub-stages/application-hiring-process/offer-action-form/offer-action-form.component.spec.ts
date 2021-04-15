import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferActionFormComponent } from './offer-action-form.component';

describe('OfferActionFormComponent', () => {
	let component: OfferActionFormComponent;
	let fixture: ComponentFixture<OfferActionFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferActionFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferActionFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
