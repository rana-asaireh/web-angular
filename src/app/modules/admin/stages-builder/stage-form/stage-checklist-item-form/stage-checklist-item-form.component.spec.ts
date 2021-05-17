import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StageChecklistItemFormComponent } from './stage-checklist-item-form.component';

describe('StageChecklistItemFormComponent', () => {
	let component: StageChecklistItemFormComponent;
	let fixture: ComponentFixture<StageChecklistItemFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StageChecklistItemFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StageChecklistItemFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
