import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { JobPostItemComponent } from './job-post-item.component';

describe('JobPostItemComponent', () => {
	let component: JobPostItemComponent;
	let fixture: ComponentFixture<JobPostItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostItemComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
