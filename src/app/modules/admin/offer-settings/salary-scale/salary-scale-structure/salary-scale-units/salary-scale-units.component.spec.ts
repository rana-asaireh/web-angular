import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryScaleUnitsComponent } from './salary-scale-units.component';

describe('SalaryScaleUnitsComponent', () => {
	let component: SalaryScaleUnitsComponent;
	let fixture: ComponentFixture<SalaryScaleUnitsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SalaryScaleUnitsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SalaryScaleUnitsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
