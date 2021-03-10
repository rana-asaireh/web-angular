import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfessionalInformationModalComponent } from './professional-information-modal.component';

describe('ProfessionalInformationModalComponent', () => {
	let component: ProfessionalInformationModalComponent;
	let fixture: ComponentFixture<ProfessionalInformationModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ProfessionalInformationModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ProfessionalInformationModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
