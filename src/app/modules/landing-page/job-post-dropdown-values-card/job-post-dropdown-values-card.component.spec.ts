import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobPostDropDownValuesCardComponent } from './job-post-dropdown-values-card.component';

describe('JobPostDropDownValuesCardComponent', () => {
	let component: JobPostDropDownValuesCardComponent;
	let fixture: ComponentFixture<JobPostDropDownValuesCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostDropDownValuesCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostDropDownValuesCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
