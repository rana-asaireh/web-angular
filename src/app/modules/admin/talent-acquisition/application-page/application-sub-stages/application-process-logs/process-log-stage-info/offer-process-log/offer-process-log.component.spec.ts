import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferProcessLogComponent } from './offer-process-log.component';

describe('OfferProcessLogComponent', () => {
	let component: OfferProcessLogComponent;
	let fixture: ComponentFixture<OfferProcessLogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OfferProcessLogComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OfferProcessLogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
