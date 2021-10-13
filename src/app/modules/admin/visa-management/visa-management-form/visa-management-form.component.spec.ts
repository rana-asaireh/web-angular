import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisaManagementFormComponent } from './visa-management-form.component';

describe('VisaManagementFormComponent', () => {
	let component: VisaManagementFormComponent;
	let fixture: ComponentFixture<VisaManagementFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VisaManagementFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VisaManagementFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
