import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfessionalInformationFormComponent } from './professional-information-form.component';

describe('ProfessionalInformationFormComponent', () => {
	let component: ProfessionalInformationFormComponent;
	let fixture: ComponentFixture<ProfessionalInformationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfessionalInformationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfessionalInformationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
