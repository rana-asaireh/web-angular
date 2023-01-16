import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedOfferActionItemComponent } from './shared-offer-action-item.component';

describe('SharedOfferActionItemComponent', () => {
	let component: SharedOfferActionItemComponent;
	let fixture: ComponentFixture<SharedOfferActionItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedOfferActionItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedOfferActionItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
