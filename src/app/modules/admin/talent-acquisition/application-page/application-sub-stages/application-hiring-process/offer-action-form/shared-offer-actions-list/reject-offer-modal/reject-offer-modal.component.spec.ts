import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RejectOfferModalComponent } from './reject-offer-modal.component';

describe('RejectOfferModalComponent', () => {
	let component: RejectOfferModalComponent;
	let fixture: ComponentFixture<RejectOfferModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RejectOfferModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RejectOfferModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
