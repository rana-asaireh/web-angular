import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartUnitComponent } from './chart-unit.component';

describe('ChartUnitComponent', () => {
	let component: ChartUnitComponent;
	let fixture: ComponentFixture<ChartUnitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChartUnitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChartUnitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
