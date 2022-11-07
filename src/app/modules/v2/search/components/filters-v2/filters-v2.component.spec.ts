import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FiltersV2Component } from './filters-v2.component';

describe('FiltersV2Component', () => {
	let component: FiltersV2Component;
	let fixture: ComponentFixture<FiltersV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FiltersV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FiltersV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
