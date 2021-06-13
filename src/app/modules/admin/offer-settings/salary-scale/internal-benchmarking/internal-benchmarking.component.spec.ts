import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { InternalBenchmarkingComponent } from './internal-benchmarking.component';

describe('InternalBenchmarkingComponent', () => {
	let component: InternalBenchmarkingComponent;
	let fixture: ComponentFixture<InternalBenchmarkingComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalBenchmarkingComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalBenchmarkingComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
