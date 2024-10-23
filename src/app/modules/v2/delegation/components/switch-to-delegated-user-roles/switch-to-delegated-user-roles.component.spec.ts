import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwitchToDelegatedUserRolesComponent } from './switch-to-delegated-user-roles.component';

describe('SwitchToDelegatedUserRolesComponent', () => {
	let component: SwitchToDelegatedUserRolesComponent;
	let fixture: ComponentFixture<SwitchToDelegatedUserRolesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SwitchToDelegatedUserRolesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SwitchToDelegatedUserRolesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
