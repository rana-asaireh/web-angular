import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChecklistItemRejectionModalComponent } from './checklist-item-rejection-modal.component';

describe('ChecklistItemRejectionModalComponent', () => {
	let component: ChecklistItemRejectionModalComponent;
	let fixture: ComponentFixture<ChecklistItemRejectionModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistItemRejectionModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistItemRejectionModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
