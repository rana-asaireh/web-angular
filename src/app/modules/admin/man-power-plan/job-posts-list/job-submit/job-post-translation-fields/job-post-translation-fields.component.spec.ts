import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostTranslationFieldsComponent } from './job-post-translation-fields.component';

describe('JobPostTranslationFieldsComponent', () => {
	let component: JobPostTranslationFieldsComponent;
	let fixture: ComponentFixture<JobPostTranslationFieldsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostTranslationFieldsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostTranslationFieldsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
