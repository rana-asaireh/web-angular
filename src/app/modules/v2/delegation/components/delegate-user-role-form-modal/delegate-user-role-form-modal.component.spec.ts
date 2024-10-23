import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DelegateUserRoleFormModalComponent } from './delegate-user-role-form-modal.component';

describe('DelegateUserRoleFormModalComponent', () => {
	let component: DelegateUserRoleFormModalComponent;
	let fixture: ComponentFixture<DelegateUserRoleFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DelegateUserRoleFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DelegateUserRoleFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
