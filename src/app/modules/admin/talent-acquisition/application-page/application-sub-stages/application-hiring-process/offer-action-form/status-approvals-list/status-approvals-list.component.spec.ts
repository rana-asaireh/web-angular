import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusApprovalsListComponent } from './status-approvals-list.component';

describe('StatusApprovalsListComponent', () => {
	let component: StatusApprovalsListComponent;
	let fixture: ComponentFixture<StatusApprovalsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StatusApprovalsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StatusApprovalsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
