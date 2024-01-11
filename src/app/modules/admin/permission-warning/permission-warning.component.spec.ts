import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermissionWarningComponent } from './permission-warning.component';

describe('PermissionWarningComponent', () => {
	let component: PermissionWarningComponent;
	let fixture: ComponentFixture<PermissionWarningComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PermissionWarningComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PermissionWarningComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
