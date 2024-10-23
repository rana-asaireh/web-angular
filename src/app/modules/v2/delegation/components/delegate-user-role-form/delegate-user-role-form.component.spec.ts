import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DelegateUserRoleFormComponent } from './delegate-user-role-form.component';

describe('DelegateUserRoleFormComponent', () => {
	let component: DelegateUserRoleFormComponent;
	let fixture: ComponentFixture<DelegateUserRoleFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DelegateUserRoleFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DelegateUserRoleFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
