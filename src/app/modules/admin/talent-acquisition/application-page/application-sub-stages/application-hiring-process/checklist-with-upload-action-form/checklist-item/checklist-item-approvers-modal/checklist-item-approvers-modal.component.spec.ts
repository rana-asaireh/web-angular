import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChecklistItemApproversModalComponent } from './checklist-item-approvers-modal.component';

describe('ChecklistItemApproversModalComponent', () => {
	let component: ChecklistItemApproversModalComponent;
	let fixture: ComponentFixture<ChecklistItemApproversModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistItemApproversModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistItemApproversModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
