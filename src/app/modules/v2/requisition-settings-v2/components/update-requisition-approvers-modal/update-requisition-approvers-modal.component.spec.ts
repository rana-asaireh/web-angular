import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateRequisitionApproversModalComponent } from './update-requisition-approvers-modal.component';

describe('UpdateRequisitionApproversModalComponent', () => {
	let component: UpdateRequisitionApproversModalComponent;
	let fixture: ComponentFixture<UpdateRequisitionApproversModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UpdateRequisitionApproversModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UpdateRequisitionApproversModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
