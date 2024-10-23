import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DelegationLogsListComponent } from './delegation-logs-list.component';

describe('DelegationLogsListComponent', () => {
	let component: DelegationLogsListComponent;
	let fixture: ComponentFixture<DelegationLogsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DelegationLogsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DelegationLogsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
