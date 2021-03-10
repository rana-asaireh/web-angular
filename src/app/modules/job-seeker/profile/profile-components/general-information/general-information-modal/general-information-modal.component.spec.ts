import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralInformationModalComponent } from './general-information-modal.component';

describe('GeneralInformationModalComponent', () => {
	let component: GeneralInformationModalComponent;
	let fixture: ComponentFixture<GeneralInformationModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [GeneralInformationModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(GeneralInformationModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
