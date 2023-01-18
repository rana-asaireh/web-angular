import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedOfferActionsModalV2Component } from './shared-offer-actions-modal-v2.component';

describe('SharedOfferActionsModalV2Component', () => {
	let component: SharedOfferActionsModalV2Component;
	let fixture: ComponentFixture<SharedOfferActionsModalV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedOfferActionsModalV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedOfferActionsModalV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
