import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryScaleStructureComponent } from './salary-scale-structure.component';

describe('SalaryScaleStructureComponent', () => {
	let component: SalaryScaleStructureComponent;
	let fixture: ComponentFixture<SalaryScaleStructureComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SalaryScaleStructureComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SalaryScaleStructureComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
