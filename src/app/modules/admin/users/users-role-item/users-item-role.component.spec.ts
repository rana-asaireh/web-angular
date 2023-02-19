import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UsersItemRoleComponent } from './users-item-role.component';

describe('UsersItemRoleComponent', () => {
	let component: UsersItemRoleComponent;
	let fixture: ComponentFixture<UsersItemRoleComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UsersItemRoleComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UsersItemRoleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
