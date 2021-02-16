import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfessionalExperienceFormComponent } from './professional-experience-form.component';

describe('ProfessionalExperienceFormComponent', () => {
	let component: ProfessionalExperienceFormComponent;
	let fixture: ComponentFixture<ProfessionalExperienceFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfessionalExperienceFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfessionalExperienceFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
