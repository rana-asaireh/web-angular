import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedOfferActionsListComponent } from './shared-offer-actions-list.component';

describe('SharedOfferActionsListComponent', () => {
	let component: SharedOfferActionsListComponent;
	let fixture: ComponentFixture<SharedOfferActionsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedOfferActionsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedOfferActionsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
