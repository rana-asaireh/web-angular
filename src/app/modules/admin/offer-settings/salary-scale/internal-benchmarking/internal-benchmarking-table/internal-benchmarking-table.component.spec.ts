import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { InternalBenchmarkingTableComponent } from './internal-benchmarking-table.component';

describe('InternalBenchmarkingTableComponent', () => {
	let component: InternalBenchmarkingTableComponent;
	let fixture: ComponentFixture<InternalBenchmarkingTableComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalBenchmarkingTableComponent],
			imports: [TranslateModule.forRoot(), HttpClientModule],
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
