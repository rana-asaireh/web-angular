import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryScaleUnitsSubmitComponent } from './salary-scale-units-submit.component';

describe('SalaryScaleUnitsSubmitComponent', () => {
	let component: SalaryScaleUnitsSubmitComponent;
	let fixture: ComponentFixture<SalaryScaleUnitsSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SalaryScaleUnitsSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SalaryScaleUnitsSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
