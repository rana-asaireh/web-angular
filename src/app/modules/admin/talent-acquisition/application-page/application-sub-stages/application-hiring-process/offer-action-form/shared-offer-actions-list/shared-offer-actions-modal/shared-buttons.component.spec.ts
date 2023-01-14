import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedOfferActionsModalComponent } from './shared-offer-actions-modal.component';

describe('SharedOfferActionsModalComponent', () => {
	let component: SharedOfferActionsModalComponent;
	let fixture: ComponentFixture<SharedOfferActionsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedOfferActionsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedOfferActionsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
