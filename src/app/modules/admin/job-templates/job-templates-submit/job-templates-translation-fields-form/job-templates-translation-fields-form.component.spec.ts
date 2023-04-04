import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobTemplatesTranslationFieldsFormComponent } from './job-templates-translation-fields-form.component';

describe('JobTemplatesTranslationFieldsFormComponent', () => {
	let component: JobTemplatesTranslationFieldsFormComponent;
	let fixture: ComponentFixture<JobTemplatesTranslationFieldsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobTemplatesTranslationFieldsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobTemplatesTranslationFieldsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
