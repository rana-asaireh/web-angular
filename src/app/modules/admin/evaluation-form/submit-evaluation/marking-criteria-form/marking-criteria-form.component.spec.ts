import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarkingCriteriaFormComponent } from './marking-criteria-form.component';

describe('MarkingCriteriaFormComponent', () => {
	let component: MarkingCriteriaFormComponent;
	let fixture: ComponentFixture<MarkingCriteriaFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MarkingCriteriaFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MarkingCriteriaFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
