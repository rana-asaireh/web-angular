import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryRangeTableComponent } from './salary-range-table.component';

describe('SalaryRangeTableComponent', () => {
	let component: SalaryRangeTableComponent;
	let fixture: ComponentFixture<SalaryRangeTableComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SalaryRangeTableComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SalaryRangeTableComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
