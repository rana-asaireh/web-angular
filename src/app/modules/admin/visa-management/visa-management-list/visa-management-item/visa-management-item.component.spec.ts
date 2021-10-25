import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisaManagementItemComponent } from './visa-management-item.component';

describe('VisaManagementItemComponent', () => {
	let component: VisaManagementItemComponent;
	let fixture: ComponentFixture<VisaManagementItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VisaManagementItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VisaManagementItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
