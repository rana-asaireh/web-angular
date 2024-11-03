import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequisitionSettingsComponent } from './requisition-settings.component';

describe('RequisitionSettingsComponent', () => {
	let component: RequisitionSettingsComponent;
	let fixture: ComponentFixture<RequisitionSettingsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RequisitionSettingsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RequisitionSettingsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
