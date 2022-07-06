import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApproveOfferInfoComponent } from './shared-approve-offer-info.component';

describe('SharedApproveOfferInfoComponent', () => {
	let component: SharedApproveOfferInfoComponent;
	let fixture: ComponentFixture<SharedApproveOfferInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApproveOfferInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApproveOfferInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
