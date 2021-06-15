import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StairsChartComponent } from './stairs-chart.component';

describe('StairsChartComponent', () => {
	let component: StairsChartComponent;
	let fixture: ComponentFixture<StairsChartComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StairsChartComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(StairsChartComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
