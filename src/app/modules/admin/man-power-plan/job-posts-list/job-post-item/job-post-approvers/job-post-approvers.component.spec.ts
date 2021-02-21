import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { JobPostApproversComponent } from './job-post-approvers.component';

describe('JobPostApproversComponent', () => {
	let component: JobPostApproversComponent;
	let fixture: ComponentFixture<JobPostApproversComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostApproversComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostApproversComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
