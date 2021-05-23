import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OffersListHistoryComponent } from './offers-list-history.component';

describe('OffersListHistoryComponent', () => {
	let component: OffersListHistoryComponent;
	let fixture: ComponentFixture<OffersListHistoryComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OffersListHistoryComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OffersListHistoryComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
