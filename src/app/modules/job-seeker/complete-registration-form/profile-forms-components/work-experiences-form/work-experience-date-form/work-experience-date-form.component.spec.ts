import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkExperienceDateFormComponent } from './work-experience-date-form.component';

describe('WorkExperienceDateFormComponent', () => {
	let component: WorkExperienceDateFormComponent;
	let fixture: ComponentFixture<WorkExperienceDateFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [WorkExperienceDateFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(WorkExperienceDateFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
