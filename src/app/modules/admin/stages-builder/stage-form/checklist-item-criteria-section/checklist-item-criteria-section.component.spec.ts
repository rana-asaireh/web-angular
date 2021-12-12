import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChecklistItemCriteriaSectionComponent } from './checklist-item-criteria-section.component';

describe('ChecklistItemCriteriaSectionComponent', () => {
	let component: ChecklistItemCriteriaSectionComponent;
	let fixture: ComponentFixture<ChecklistItemCriteriaSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistItemCriteriaSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistItemCriteriaSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
