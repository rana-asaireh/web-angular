import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StageActionCategoryFormComponent } from './stage-action-category-form.component';

describe('StageActionCategoryFormComponent', () => {
	let component: StageActionCategoryFormComponent;
	let fixture: ComponentFixture<StageActionCategoryFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StageActionCategoryFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StageActionCategoryFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
