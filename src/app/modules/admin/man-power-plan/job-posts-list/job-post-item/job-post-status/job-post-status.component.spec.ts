import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { JobPostStatusComponent } from './job-post-status.component';

describe('JobPostStatusComponent', () => {
	let component: JobPostStatusComponent;
	let fixture: ComponentFixture<JobPostStatusComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostStatusComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostStatusComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
