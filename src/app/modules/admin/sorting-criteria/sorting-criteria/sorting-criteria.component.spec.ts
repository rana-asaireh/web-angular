import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SortingCriteriaComponent } from './sorting-criteria.component';

describe('SortingCriteriaComponent', () => {
	let component: SortingCriteriaComponent;
	let fixture: ComponentFixture<SortingCriteriaComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SortingCriteriaComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SortingCriteriaComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
