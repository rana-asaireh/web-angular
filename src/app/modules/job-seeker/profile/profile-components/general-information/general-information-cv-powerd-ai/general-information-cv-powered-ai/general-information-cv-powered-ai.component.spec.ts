import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralInformationCvPoweredAiComponent } from './general-information-cv-powered-ai.component';

describe('GeneralInformationCvPoweredAiComponent', () => {
	let component: GeneralInformationCvPoweredAiComponent;
	let fixture: ComponentFixture<GeneralInformationCvPoweredAiComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [GeneralInformationCvPoweredAiComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(GeneralInformationCvPoweredAiComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
