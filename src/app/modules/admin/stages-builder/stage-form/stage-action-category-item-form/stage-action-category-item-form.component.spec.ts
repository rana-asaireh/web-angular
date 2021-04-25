import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StageActionCategoryItemFormComponent } from './stage-action-category-item-form.component';

describe('StageActionCategoryItemFormComponent', () => {
	let component: StageActionCategoryItemFormComponent;
	let fixture: ComponentFixture<StageActionCategoryItemFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StageActionCategoryItemFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StageActionCategoryItemFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
