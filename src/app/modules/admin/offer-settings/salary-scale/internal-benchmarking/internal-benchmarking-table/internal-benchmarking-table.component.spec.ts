import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalBenchmarkingTableComponent } from './internal-benchmarking-table.component';

describe('InternalBenchmarkingTableComponent', () => {
	let component: InternalBenchmarkingTableComponent;
	let fixture: ComponentFixture<InternalBenchmarkingTableComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalBenchmarkingTableComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalBenchmarkingTableComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
