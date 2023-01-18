import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedOfferActionsListV2Component } from './shared-offer-actions-list-v2.component';

describe('SharedOfferActionsListV2Component', () => {
	let component: SharedOfferActionsListV2Component;
	let fixture: ComponentFixture<SharedOfferActionsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedOfferActionsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedOfferActionsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
