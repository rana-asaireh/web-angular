import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApprverApproverInfoComponent } from './shared-approve-approver-info.component';

describe('SharedApprverApproverInfoComponent', () => {
	let component: SharedApprverApproverInfoComponent;
	let fixture: ComponentFixture<SharedApprverApproverInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApprverApproverInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApprverApproverInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
