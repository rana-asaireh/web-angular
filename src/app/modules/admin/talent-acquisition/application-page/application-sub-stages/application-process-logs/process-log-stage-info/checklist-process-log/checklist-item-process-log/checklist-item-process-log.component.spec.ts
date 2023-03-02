import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChecklistItemProcessLogComponent } from './checklist-item-process-log.component';

describe('ChecklistItemProcessLogComponent', () => {
	let component: ChecklistItemProcessLogComponent;
	let fixture: ComponentFixture<ChecklistItemProcessLogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistItemProcessLogComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistItemProcessLogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
