import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApproveUserInfoComponent } from './shared-approve-user-info.component';

describe('SharedApproveUserInfoComponent', () => {
	let component: SharedApproveUserInfoComponent;
	let fixture: ComponentFixture<SharedApproveUserInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApproveUserInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApproveUserInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
