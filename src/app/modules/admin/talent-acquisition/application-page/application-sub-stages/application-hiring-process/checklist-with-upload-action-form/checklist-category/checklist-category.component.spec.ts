import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChecklistCategoryComponent } from './checklist-category.component';

describe('ChecklistCategoryComponent', () => {
	let component: ChecklistCategoryComponent;
	let fixture: ComponentFixture<ChecklistCategoryComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChecklistCategoryComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChecklistCategoryComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
