import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApproveProfileInfoComponent } from './shared-approve-profile-info.component';

describe('SharedApproveProfileInfoComponent', () => {
	let component: SharedApproveProfileInfoComponent;
	let fixture: ComponentFixture<SharedApproveProfileInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApproveProfileInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApproveProfileInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
