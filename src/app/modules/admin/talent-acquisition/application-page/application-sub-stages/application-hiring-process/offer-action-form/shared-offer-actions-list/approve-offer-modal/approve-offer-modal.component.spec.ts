import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveOfferModalComponent } from './approve-offer-modal.component';

describe('ApproveOfferModalComponent', () => {
	let component: ApproveOfferModalComponent;
	let fixture: ComponentFixture<ApproveOfferModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApproveOfferModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApproveOfferModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
