import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterCustomizationComponent } from './filter-customization.component';

describe('FilterCustomizationComponent', () => {
	let component: FilterCustomizationComponent;
	let fixture: ComponentFixture<FilterCustomizationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FilterCustomizationComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FilterCustomizationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
