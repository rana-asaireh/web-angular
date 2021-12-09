import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InternalDatabaseWorkExperienceFormComponent } from './internal-database-work-experience-form.component';

describe('InternalDatabaseWorkExperienceFormComponent', () => {
	let component: InternalDatabaseWorkExperienceFormComponent;
	let fixture: ComponentFixture<InternalDatabaseWorkExperienceFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InternalDatabaseWorkExperienceFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InternalDatabaseWorkExperienceFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
