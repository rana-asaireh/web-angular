import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgUnitExtraApproversFormComponent } from './org-struct-approvers-submit-form.component';

describe('OfferRequisitionSubmitFormComponent', () => {
	let component: OrgUnitExtraApproversFormComponent;
	let fixture: ComponentFixture<OrgUnitExtraApproversFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgUnitExtraApproversFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgUnitExtraApproversFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
