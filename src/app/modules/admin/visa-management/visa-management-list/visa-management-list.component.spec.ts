import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisaManagementListComponent } from './visa-management-list.component';

describe('VisaManagementListComponent', () => {
	let component: VisaManagementListComponent;
	let fixture: ComponentFixture<VisaManagementListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VisaManagementListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VisaManagementListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
