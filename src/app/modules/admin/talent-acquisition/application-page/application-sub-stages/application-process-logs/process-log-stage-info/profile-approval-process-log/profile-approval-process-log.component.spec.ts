import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileApprovalProcessLogComponent } from './profile-approval-process-log.component';

describe('ProfileApprovalProcessLogComponent', () => {
	let component: ProfileApprovalProcessLogComponent;
	let fixture: ComponentFixture<ProfileApprovalProcessLogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfileApprovalProcessLogComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfileApprovalProcessLogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
