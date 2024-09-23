import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DelegationTransactionsListComponent } from './delegation-transactions-list.component';

describe('DelegationTransactionsListComponent', () => {
	let component: DelegationTransactionsListComponent;
	let fixture: ComponentFixture<DelegationTransactionsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DelegationTransactionsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DelegationTransactionsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
