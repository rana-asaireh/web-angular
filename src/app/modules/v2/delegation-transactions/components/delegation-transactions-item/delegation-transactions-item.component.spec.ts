import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DelegationTransactionsItemComponent } from './delegation-transactions-item.component';

describe('DelegationTransactionsItemComponent', () => {
	let component: DelegationTransactionsItemComponent;
	let fixture: ComponentFixture<DelegationTransactionsItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DelegationTransactionsItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DelegationTransactionsItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
