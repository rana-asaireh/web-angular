import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditLogChangesModalComponent } from './audit-log-changes-modal.component';

describe('AuditLogChangesModalComponent', () => {
	let component: AuditLogChangesModalComponent;
	let fixture: ComponentFixture<AuditLogChangesModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AuditLogChangesModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AuditLogChangesModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
