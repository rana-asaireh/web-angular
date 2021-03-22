import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationGeneralInformationComponent } from './application-general-information.component';

describe('ApplicationGeneralInformationComponent', () => {
	let component: ApplicationGeneralInformationComponent;
	let fixture: ComponentFixture<ApplicationGeneralInformationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ApplicationGeneralInformationComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ApplicationGeneralInformationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
