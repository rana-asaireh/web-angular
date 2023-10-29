import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsSubscriptionHeaderComponent } from './inviews-subscription-header.component';

describe('InviewsSubscriptionHeaderComponent', () => {
	let component: InviewsSubscriptionHeaderComponent;
	let fixture: ComponentFixture<InviewsSubscriptionHeaderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsSubscriptionHeaderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsSubscriptionHeaderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
