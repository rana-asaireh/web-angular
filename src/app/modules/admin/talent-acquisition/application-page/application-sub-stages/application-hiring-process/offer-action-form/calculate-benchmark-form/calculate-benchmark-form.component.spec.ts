import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculateBenchmarkFormComponent } from './calculate-benchmark-form.component';

describe('CalculateBenchmarkFormComponent', () => {
	let component: CalculateBenchmarkFormComponent;
	let fixture: ComponentFixture<CalculateBenchmarkFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CalculateBenchmarkFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CalculateBenchmarkFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
