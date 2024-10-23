import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsersDelegationsOptionsListComponent } from './users-delegations-options-list.component';

describe('UsersDelegationsOptionsListComponent', () => {
	let component: UsersDelegationsOptionsListComponent;
	let fixture: ComponentFixture<UsersDelegationsOptionsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UsersDelegationsOptionsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UsersDelegationsOptionsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
