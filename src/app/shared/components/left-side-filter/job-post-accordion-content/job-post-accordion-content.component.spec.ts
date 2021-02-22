import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { JobPostAccordionContentComponent } from './job-post-accordion-content.component';
describe('AccordionContentComponent', () => {
	let component: JobPostAccordionContentComponent;
	let fixture: ComponentFixture<JobPostAccordionContentComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostAccordionContentComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostAccordionContentComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
