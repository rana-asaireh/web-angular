import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicFiltersV2Component } from './dynamic-filters-v2.component';

describe('DynamicFiltersV2Component', () => {
	let component: DynamicFiltersV2Component;
	let fixture: ComponentFixture<DynamicFiltersV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DynamicFiltersV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DynamicFiltersV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
