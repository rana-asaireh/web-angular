import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserItemDetailsComponent } from './users-item-details.component';

describe('UserItemDetailsComponent', () => {
	let component: UserItemDetailsComponent;
	let fixture: ComponentFixture<UserItemDetailsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UserItemDetailsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UserItemDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
