import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpectedSalaryPercentageRangesComponent } from './expected-salary-percentage-ranges.component';

describe('ExpectedSalaryPercentageRangesComponent', () => {
	let component: ExpectedSalaryPercentageRangesComponent;
	let fixture: ComponentFixture<ExpectedSalaryPercentageRangesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExpectedSalaryPercentageRangesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExpectedSalaryPercentageRangesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
