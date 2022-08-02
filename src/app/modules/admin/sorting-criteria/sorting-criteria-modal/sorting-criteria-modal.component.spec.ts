import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SortingCriteriaModalComponent } from './sorting-criteria-modal.component';

describe('SortingCriteriaModalComponent', () => {
	let component: SortingCriteriaModalComponent;
	let fixture: ComponentFixture<SortingCriteriaModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SortingCriteriaModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SortingCriteriaModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
