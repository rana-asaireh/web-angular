import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryScaleUnitsSubmitFormComponent } from './salary-scale-units-submit-form.component';

describe('SalaryScaleUnitsSubmitFormComponent', () => {
	let component: SalaryScaleUnitsSubmitFormComponent;
	let fixture: ComponentFixture<SalaryScaleUnitsSubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SalaryScaleUnitsSubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SalaryScaleUnitsSubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
