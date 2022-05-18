import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SortingCriteriaFormComponent } from './sorting-criteria-form.component';

describe('SortingCriteriaFormComponent', () => {
	let component: SortingCriteriaFormComponent;
	let fixture: ComponentFixture<SortingCriteriaFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SortingCriteriaFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SortingCriteriaFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
