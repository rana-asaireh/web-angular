import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApproveJobInfoComponent } from './shared-approve-job-info.component';

describe('SharedApproveJobInfoComponent', () => {
	let component: SharedApproveJobInfoComponent;
	let fixture: ComponentFixture<SharedApproveJobInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApproveJobInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApproveJobInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
