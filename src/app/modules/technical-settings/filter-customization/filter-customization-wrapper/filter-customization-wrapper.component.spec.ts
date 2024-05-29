import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterCustomizationWrapperComponent } from './filter-customization-wrapper.component';

describe('FilterCustomizationWrapperComponent', () => {
	let component: FilterCustomizationWrapperComponent;
	let fixture: ComponentFixture<FilterCustomizationWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FilterCustomizationWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FilterCustomizationWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
