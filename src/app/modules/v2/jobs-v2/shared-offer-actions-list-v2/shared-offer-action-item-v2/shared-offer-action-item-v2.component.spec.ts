import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedOfferActionItemV2Component } from './shared-offer-action-item-v2.component';

describe('SharedOfferActionItemV2Component', () => {
	let component: SharedOfferActionItemV2Component;
	let fixture: ComponentFixture<SharedOfferActionItemV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedOfferActionItemV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedOfferActionItemV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
